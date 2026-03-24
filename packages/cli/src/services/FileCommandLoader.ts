/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { promises as fs } from 'node:fs';
import path from 'node:path';
import toml from '@iarna/toml';
import { glob } from 'glob';
import { z } from 'zod';
import { Storage, coreEvents, type Config } from '@google/gemini-cli-core';
import type { ICommandLoader } from './types.js';
import type {
  CommandContext,
  SlashCommand,
  SlashCommandActionReturn,
} from '../ui/commands/types.js';
import { CommandKind } from '../ui/commands/types.js';
import { DefaultArgumentProcessor } from './prompt-processors/argumentProcessor.js';
import type {
  IPromptProcessor,
  PromptPipelineContent,
} from './prompt-processors/types.js';
import {
  SHORTHAND_ARGS_PLACEHOLDER,
  SHELL_INJECTION_TRIGGER,
  AT_FILE_INJECTION_TRIGGER,
} from './prompt-processors/types.js';
import {
  ConfirmationRequiredError,
  ShellProcessor,
} from './prompt-processors/shellProcessor.js';
import { AtFileProcessor } from './prompt-processors/atFileProcessor.js';
import { sanitizeForDisplay } from '../ui/utils/textUtils.js';

interface CommandDirectory {
  path: string;
  kind: CommandKind;
  extensionName?: string;
  extensionId?: string;
}

/**
 * Defines the Zod schema for a 命令 definition 文件. This serves as the
 * single source of truth for 两者 validation and 类型 inference.
 */
const TomlCommandDefSchema = z.object({
  prompt: z.string({
    required_error: "The 'prompt' field is required.",
    invalid_type_error: "The 'prompt' field must be a string.",
  }),
  description: z.string().optional(),
});

/**
 * Discovers and 加载 自定义 slash 命令 from .toml 文件 in 两者 the
 * user's 全局 配置 目录 and the 当前 project's 目录.
 *
 * This loader is responsible for:
 * - Recursively scanning 命令 目录.
 * - Parsing and validating TOML 文件.
 * - Adapting 有效 definitions into 可执行 SlashCommand 对象.
 * - Handling 文件 system 错误 and malformed 文件 gracefully.
 */
export class FileCommandLoader implements ICommandLoader {
  private readonly projectRoot: string;
  private readonly folderTrustEnabled: boolean;
  private readonly isTrustedFolder: boolean;

  constructor(private readonly config: Config | null) {
    this.folderTrustEnabled = !!config?.getFolderTrust();
    this.isTrustedFolder = !!config?.isTrustedFolder();
    this.projectRoot = config?.getProjectRoot() || process.cwd();
  }

  /**
   * 加载 所有 命令 from user, project, and 扩展 目录.
   * 返回 命令 in 顺序: user → project → 扩展 (alphabetically).
   *
   * 顺序 is 重要 for conflict resolution in CommandService:
   * - User/project 命令 (without extensionName) use "最后一个 wins" strategy
   * - 扩展 命令 (with extensionName) 获取 renamed if conflicts exist
   *
   * @param 信号 An AbortSignal to 取消 the 加载中 进程.
   * @returns A Promise that resolves to an 数组 of 所有 loaded SlashCommands.
   */
  async loadCommands(signal: AbortSignal): Promise<SlashCommand[]> {
    if (this.folderTrustEnabled && !this.isTrustedFolder) {
      return [];
    }

    const allCommands: SlashCommand[] = [];
    const globOptions = {
      nodir: true,
      dot: true,
      signal,
      follow: true,
    };

    // 加载 命令 from 每个 目录
    const commandDirs = this.getCommandDirectories();
    for (const dirInfo of commandDirs) {
      try {
        const files = await glob('**/*.toml', {
          ...globOptions,
          cwd: dirInfo.path,
        });

        const commandPromises = files.map((file) =>
          this.parseAndAdaptFile(
            path.join(dirInfo.path, file),
            dirInfo.path,
            dirInfo.kind,
            dirInfo.extensionName,
            dirInfo.extensionId,
          ),
        );

        const commands = (await Promise.all(commandPromises)).filter(
          (cmd): cmd is SlashCommand => cmd !== null,
        );

        // 添加 所有 命令 without deduplication
        allCommands.push(...commands);
      } catch (error) {
        if (
          !signal.aborted &&
          // eslint-禁用-下一个-line @typescript-eslint/no-不安全-类型-断言
          (error as { code?: string })?.code !== 'ENOENT'
        ) {
          coreEvents.emitFeedback(
            'error',
            `[FileCommandLoader] Error loading commands from ${dirInfo.path}:`,
            error,
          );
        }
      }
    }

    return allCommands;
  }

  /**
   * 获取 所有 命令 目录 in 顺序 for 加载中.
   * User 命令 → Project 命令 → 扩展 命令
   * This 顺序 ensures 扩展 命令 can detect 所有 conflicts.
   */
  private getCommandDirectories(): CommandDirectory[] {
    const dirs: CommandDirectory[] = [];

    const storage = this.config?.storage ?? new Storage(this.projectRoot);

    // 1. User 命令
    dirs.push({
      path: Storage.getUserCommandsDir(),
      kind: CommandKind.USER_FILE,
    });

    // 2. Project 命令
    dirs.push({
      path: storage.getProjectCommandsDir(),
      kind: CommandKind.WORKSPACE_FILE,
    });

    // 3. 扩展 命令 (processed 最后一个 to detect 所有 conflicts)
    if (this.config) {
      const activeExtensions = this.config
        .getExtensions()
        .filter((ext) => ext.isActive)
        .sort((a, b) => a.name.localeCompare(b.name)); // 排序 alphabetically for 确定性 加载中

      const extensionCommandDirs = activeExtensions.map((ext) => ({
        path: path.join(ext.path, 'commands'),
        kind: CommandKind.EXTENSION_FILE,
        extensionName: ext.name,
        extensionId: ext.id,
      }));

      dirs.push(...extensionCommandDirs);
    }

    return dirs;
  }

  /**
   * Parses a single .toml 文件 and transforms it into a SlashCommand 对象.
   * @param filePath The absolute 路径 to the .toml 文件.
   * @param baseDir The 根 命令 目录 for 名称 calculation.
   * @param kind The CommandKind.
   * @param extensionName 可选 扩展 名称 to prefix 命令 with.
   * @returns A Promise resolving to a SlashCommand, or 空 if 该文件 is 无效.
   */
  private async parseAndAdaptFile(
    filePath: string,
    baseDir: string,
    kind: CommandKind,
    extensionName?: string,
    extensionId?: string,
  ): Promise<SlashCommand | null> {
    let fileContent: string;
    try {
      fileContent = await fs.readFile(filePath, 'utf-8');
    } catch (error: unknown) {
      coreEvents.emitFeedback(
        'error',
        `[FileCommandLoader] Failed to read file ${filePath}:`,
        error instanceof Error ? error.message : String(error),
      );
      return null;
    }

    let parsed: unknown;
    try {
      parsed = toml.parse(fileContent);
    } catch (error: unknown) {
      coreEvents.emitFeedback(
        'error',
        `[FileCommandLoader] Failed to parse TOML file ${filePath}:`,
        error instanceof Error ? error.message : String(error),
      );
      return null;
    }

    const validationResult = TomlCommandDefSchema.safeParse(parsed);

    if (!validationResult.success) {
      coreEvents.emitFeedback(
        'error',
        `[FileCommandLoader] Skipping invalid command file: ${filePath}. Validation errors:`,
        validationResult.error.flatten(),
      );
      return null;
    }

    const validDef = validationResult.data;

    const relativePathWithExt = path.relative(baseDir, filePath);
    const relativePath = relativePathWithExt.substring(
      0,
      relativePathWithExt.length - 5, // 长度 of '.toml'
    );
    const baseCommandName = relativePath
      .split(path.sep)
      // Sanitize 每个 路径 segment to 防止 ambiguity, replacing non-allowlisted characters with underscores.
      // Since ':' is our namespace separator, this ensures that colons 不要 cause naming conflicts.
      .map((segment) => {
        let sanitized = segment.replace(/[^a-zA-Z0-9_\-.]/g, '_');

        // Truncate excessively 长 segments to 防止 UI overflow
        if (sanitized.length > 50) {
          sanitized = sanitized.substring(0, 47) + '...';
        }
        return sanitized;
      })
      .join(':');

    // 添加 扩展 名称 tag for 扩展 命令
    const defaultDescription = `Custom command from ${path.basename(filePath)}`;
    let description = validDef.description || defaultDescription;

    description = sanitizeForDisplay(description, 100);

    if (extensionName) {
      description = `[${extensionName}] ${description}`;
    }

    const processors: IPromptProcessor[] = [];
    const usesArgs = validDef.prompt.includes(SHORTHAND_ARGS_PLACEHOLDER);
    const usesShellInjection = validDef.prompt.includes(
      SHELL_INJECTION_TRIGGER,
    );
    const usesAtFileInjection = validDef.prompt.includes(
      AT_FILE_INJECTION_TRIGGER,
    );

    // 1. @-文件 Injection (Security 第一个).
    // This runs 第一个 to ensure we're not executing Shell 命令 that
    // could dynamically generate malicious @-路径.
    if (usesAtFileInjection) {
      processors.push(new AtFileProcessor(baseCommandName));
    }

    // 2. 参数 and Shell Injection.
    // This runs after 文件 内容 已被 safely injected.
    if (usesShellInjection || usesArgs) {
      processors.push(new ShellProcessor(baseCommandName));
    }

    // 3. 默认 参数 Handling.
    // Appends the raw invocation if no 明确 {{args}} are used.
    if (!usesArgs) {
      processors.push(new DefaultArgumentProcessor());
    }

    return {
      name: baseCommandName,
      description,
      kind,
      extensionName,
      extensionId,
      action: async (
        context: CommandContext,
        _args: string,
      ): Promise<SlashCommandActionReturn> => {
        if (!context.invocation) {
          coreEvents.emitFeedback(
            'error',
            `[FileCommandLoader] Critical error: Command '${baseCommandName}' was executed without invocation context.`,
          );
          return {
            type: 'submit_prompt',
            content: [{ text: validDef.prompt }], // Fallback to unprocessed prompt
          };
        }

        try {
          let processedContent: PromptPipelineContent = [
            { text: validDef.prompt },
          ];
          for (const processor of processors) {
            processedContent = await processor.process(
              processedContent,
              context,
            );
          }

          return {
            type: 'submit_prompt',
            content: processedContent,
          };
        } catch (e) {
          // 检查 if it's our 特定 错误 类型
          if (e instanceof ConfirmationRequiredError) {
            // Halt and 请求 confirmation from the UI layer.
            return {
              type: 'confirm_shell_commands',
              commandsToConfirm: e.commandsToConfirm,
              originalInvocation: {
                raw: context.invocation.raw,
              },
            };
          }
          // Re-抛出 其他 错误 to be handled by the 全局 错误 处理程序.
          throw e;
        }
      },
    };
  }
}
