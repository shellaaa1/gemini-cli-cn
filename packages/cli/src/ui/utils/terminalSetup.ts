/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * 终端 setup utility for configuring 移出+Enter and Ctrl+Enter support.
 *
 * 此模块 provides automatic detection and 配置 of various 终端
 * emulators to support multiline 输入 through modified Enter keys.
 *
 * Supported terminals:
 * - VS 代码: Configures keybindings.json to 发送 \\\r\n
 * - Cursor: Configures keybindings.json to 发送 \\\r\n (VS 代码 fork)
 * - Windsurf: Configures keybindings.json to 发送 \\\r\n (VS 代码 fork)
 * - Antigravity: Configures keybindings.json to 发送 \\\r\n (VS 代码 fork)
 *
 * For VS 代码 and its forks:
 * - 移出+Enter: Sends \\\r\n (backslash followed by CRLF)
 * - Ctrl+Enter: Sends \\\r\n (backslash followed by CRLF)
 *
 * 该模块 will not 修改 existing 移出+enter or ctrl+enter keybindings
 * to avoid conflicts with user customizations.
 */

import { promises as fs } from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import { terminalCapabilityManager } from './terminalCapabilityManager.js';

import { debugLogger, homedir } from '@google/gemini-cli-core';
import { useEffect } from 'react';
import { persistentState } from '../../utils/persistentState.js';
import { requestConsentInteractive } from '../../config/extensions/consent.js';
import type { ConfirmationRequest } from '../types.js';
import type { UseHistoryManagerReturn } from '../hooks/useHistoryManager.js';

type AddItemFn = UseHistoryManagerReturn['addItem'];

export const VSCODE_SHIFT_ENTER_SEQUENCE = '\\\r\n';

const execAsync = promisify(exec);

/**
 * 移除 single-line JSON comments (// ...) from a 字符串 to 允许 parsing
 * VS 代码 style JSON 文件 that may 包含 comments.
 */
function stripJsonComments(content: string): string {
  // 移除 single-line comments (// ...)
  return content.replace(/^\s*\/\/.*$/gm, '');
}

export interface TerminalSetupResult {
  success: boolean;
  message: string;
  requiresRestart?: boolean;
}

type SupportedTerminal = 'vscode' | 'cursor' | 'windsurf' | 'antigravity';

/**
 * 终端 metadata used for 配置.
 */
interface TerminalData {
  terminalName: string;
  appName: string;
}
const TERMINAL_DATA: Record<SupportedTerminal, TerminalData> = {
  vscode: { terminalName: 'VS Code', appName: 'Code' },
  cursor: { terminalName: 'Cursor', appName: 'Cursor' },
  windsurf: { terminalName: 'Windsurf', appName: 'Windsurf' },
  antigravity: { terminalName: 'Antigravity', appName: 'Antigravity' },
};

/**
 * Maps a supported 终端 ID to its display 名称 and 配置 文件夹 名称.
 */
function getSupportedTerminalData(
  terminal: SupportedTerminal,
): TerminalData | null {
  return TERMINAL_DATA[terminal] || null;
}

type Keybinding = {
  key?: string;
  command?: string;
  args?: { text?: string };
};

function isKeybinding(kb: unknown): kb is Keybinding {
  return typeof kb === 'object' && kb !== null;
}

/**
 * 检查 if a keybindings 数组 contains our 特定 binding for a given 键.
 */
function hasOurBinding(
  keybindings: unknown[],
  key: 'shift+enter' | 'ctrl+enter',
): boolean {
  return keybindings.some((kb) => {
    if (!isKeybinding(kb)) return false;
    return (
      kb.key === key &&
      kb.command === 'workbench.action.terminal.sendSequence' &&
      kb.args?.text === VSCODE_SHIFT_ENTER_SEQUENCE
    );
  });
}

export function getTerminalProgram(): SupportedTerminal | null {
  const termProgram = process.env['TERM_PROGRAM'];

  // 检查 VS 代码 and its forks - 检查 forks 第一个 to avoid 假 positives
  // 检查 for Cursor-特定 indicators
  if (
    process.env['CURSOR_TRACE_ID'] ||
    process.env['VSCODE_GIT_ASKPASS_MAIN']?.toLowerCase().includes('cursor')
  ) {
    return 'cursor';
  }
  // 检查 for Windsurf-特定 indicators
  if (
    process.env['VSCODE_GIT_ASKPASS_MAIN']?.toLowerCase().includes('windsurf')
  ) {
    return 'windsurf';
  }
  // 检查 for Antigravity-特定 indicators
  if (
    process.env['VSCODE_GIT_ASKPASS_MAIN']
      ?.toLowerCase()
      .includes('antigravity')
  ) {
    return 'antigravity';
  }
  // 检查 VS 代码 最后一个 since forks may also 集合 VSCODE env vars
  if (termProgram === 'vscode' || process.env['VSCODE_GIT_IPC_HANDLE']) {
    return 'vscode';
  }
  return null;
}

// 终端 detection
async function detectTerminal(): Promise<SupportedTerminal | null> {
  const envTerminal = getTerminalProgram();
  if (envTerminal) {
    return envTerminal;
  }

  // 检查 父级 进程 名称
  if (os.platform() !== 'win32') {
    try {
      const { stdout } = await execAsync('ps -o comm= -p $PPID');
      const parentName = stdout.trim();

      // 检查 forks before VS 代码 to avoid 假 positives
      if (parentName.includes('windsurf') || parentName.includes('Windsurf'))
        return 'windsurf';
      if (
        parentName.includes('antigravity') ||
        parentName.includes('Antigravity')
      )
        return 'antigravity';
      if (parentName.includes('cursor') || parentName.includes('Cursor'))
        return 'cursor';
      if (parentName.includes('code') || parentName.includes('Code'))
        return 'vscode';
    } catch (error) {
      // Continue detection even if 进程 检查 fails
      debugLogger.debug('Parent process detection failed:', error);
    }
  }

  return null;
}

// Backup 文件 helper
async function backupFile(filePath: string): Promise<void> {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupPath = `${filePath}.backup.${timestamp}`;
    await fs.copyFile(filePath, backupPath);
  } catch (error) {
    // 日志 backup 错误 but continue with operation
    debugLogger.warn(`Failed to create backup of ${filePath}:`, error);
  }
}

// 辅助函数 to 获取 VS 代码-style 配置 目录
function getVSCodeStyleConfigDir(appName: string): string | null {
  const platform = os.platform();

  if (platform === 'darwin') {
    return path.join(
      homedir(),
      'Library',
      'Application Support',
      appName,
      'User',
    );
  } else if (platform === 'win32') {
    if (!process.env['APPDATA']) {
      return null;
    }
    return path.join(process.env['APPDATA'], appName, 'User');
  } else {
    return path.join(homedir(), '.config', appName, 'User');
  }
}

// Generic VS 代码-style 终端 配置
async function configureVSCodeStyle(
  terminalName: string,
  appName: string,
): Promise<TerminalSetupResult> {
  const configDir = getVSCodeStyleConfigDir(appName);

  if (!configDir) {
    return {
      success: false,
      message: `Could not determine ${terminalName} config path on Windows: APPDATA environment variable is not set.`,
    };
  }

  const keybindingsFile = path.join(configDir, 'keybindings.json');

  try {
    await fs.mkdir(configDir, { recursive: true });

    let keybindings: unknown[] = [];
    try {
      const content = await fs.readFile(keybindingsFile, 'utf8');
      await backupFile(keybindingsFile);
      try {
        const cleanContent = stripJsonComments(content);
        // eslint-禁用-下一个-line @typescript-eslint/no-不安全-assignment
        const parsedContent = JSON.parse(cleanContent);
        if (!Array.isArray(parsedContent)) {
          return {
            success: false,
            message:
              `${terminalName} keybindings.json exists but is not a valid JSON array. ` +
              `Please fix the file manually or delete it to allow automatic configuration.\n` +
              `File: ${keybindingsFile}`,
          };
        }
        keybindings = parsedContent;
      } catch (parseError) {
        return {
          success: false,
          message:
            `Failed to parse ${terminalName} keybindings.json. The file contains invalid JSON.\n` +
            `Please fix the file manually or delete it to allow automatic configuration.\n` +
            `File: ${keybindingsFile}\n` +
            `Error: ${parseError}`,
        };
      }
    } catch {
      // 文件 doesn't exist, will 创建 新 one
    }

    const targetBindings = [
      {
        key: 'shift+enter',
        command: 'workbench.action.terminal.sendSequence',
        when: 'terminalFocus',
        args: { text: VSCODE_SHIFT_ENTER_SEQUENCE },
      },
      {
        key: 'ctrl+enter',
        command: 'workbench.action.terminal.sendSequence',
        when: 'terminalFocus',
        args: { text: VSCODE_SHIFT_ENTER_SEQUENCE },
      },
      {
        key: 'cmd+z',
        command: 'workbench.action.terminal.sendSequence',
        when: 'terminalFocus',
        args: { text: '\u001b[122;9u' },
      },
      {
        key: 'alt+z',
        command: 'workbench.action.terminal.sendSequence',
        when: 'terminalFocus',
        args: { text: '\u001b[122;3u' },
      },
      {
        key: 'shift+cmd+z',
        command: 'workbench.action.terminal.sendSequence',
        when: 'terminalFocus',
        args: { text: '\u001b[122;10u' },
      },
      {
        key: 'shift+alt+z',
        command: 'workbench.action.terminal.sendSequence',
        when: 'terminalFocus',
        args: { text: '\u001b[122;4u' },
      },
    ];

    const results = targetBindings.map((target) => {
      const hasOurBinding = keybindings.some((kb) => {
        if (!isKeybinding(kb)) return false;
        return (
          kb.key === target.key &&
          kb.command === target.command &&
          kb.args?.text === target.args.text
        );
      });

      const existingBinding = keybindings.find((kb) => {
        if (!isKeybinding(kb)) return false;
        return kb.key === target.key;
      });

      return {
        target,
        hasOurBinding,
        conflict: !!existingBinding && !hasOurBinding,
        conflictMessage: `- ${target.key.charAt(0).toUpperCase() + target.key.slice(1)} binding already exists`,
      };
    });

    if (results.every((r) => r.hasOurBinding)) {
      return {
        success: true,
        message: `${terminalName} keybindings already configured.`,
      };
    }

    const conflicts = results.filter((r) => r.conflict);
    if (conflicts.length > 0) {
      return {
        success: false,
        message:
          `Existing keybindings detected. Will not modify to avoid conflicts.\n` +
          conflicts.map((c) => c.conflictMessage).join('\n') +
          '\n' +
          `Please check and modify manually if needed: ${keybindingsFile}`,
      };
    }

    for (const { hasOurBinding, target } of results) {
      if (!hasOurBinding) {
        keybindings.unshift(target);
      }
    }

    await fs.writeFile(keybindingsFile, JSON.stringify(keybindings, null, 4));
    return {
      success: true,
      message: `Added ${targetBindings
        .map((b) => b.key.charAt(0).toUpperCase() + b.key.slice(1))
        .join(
          ', ',
        )} keybindings to ${terminalName}.\nModified: ${keybindingsFile}`,
      requiresRestart: true,
    };
  } catch (error) {
    return {
      success: false,
      message: `Failed to configure ${terminalName}.\nFile: ${keybindingsFile}\nError: ${error}`,
    };
  }
}

/**
 * 确定是否 it is 有用 to prompt the user to 运行 /终端-setup
 * in the 当前 环境.
 *
 * 返回 真 when:
 * - Kitty/modifyOtherKeys keyboard protocol is not already 已启用, and
 * - We're 运行中 inside a supported 终端 (VS 代码, Cursor, Windsurf, Antigravity), and
 * - The keybindings 文件 任一 不 exist or 不 already 包含 两者
 *   of our 移出+Enter and Ctrl+Enter bindings.
 */
export async function shouldPromptForTerminalSetup(): Promise<boolean> {
  if (terminalCapabilityManager.isKittyProtocolEnabled()) {
    return false;
  }

  const terminal = await detectTerminal();
  if (!terminal) {
    return false;
  }

  const terminalData = getSupportedTerminalData(terminal);
  if (!terminalData) {
    return false;
  }

  const configDir = getVSCodeStyleConfigDir(terminalData.appName);
  if (!configDir) {
    return false;
  }

  const keybindingsFile = path.join(configDir, 'keybindings.json');

  try {
    const content = await fs.readFile(keybindingsFile, 'utf8');
    const cleanContent = stripJsonComments(content);
    const parsedContent: unknown = JSON.parse(cleanContent) as unknown;

    if (!Array.isArray(parsedContent)) {
      return true;
    }

    const hasOurShiftEnter = hasOurBinding(parsedContent, 'shift+enter');
    const hasOurCtrlEnter = hasOurBinding(parsedContent, 'ctrl+enter');

    return !(hasOurShiftEnter && hasOurCtrlEnter);
  } catch (error) {
    debugLogger.debug(
      `Failed to read or parse keybindings, assuming prompt is needed: ${error}`,
    );
    return true;
  }
}

/**
 * 主要 终端 setup 函数 that detects and configures the 当前 终端.
 *
 * 此函数:
 * 1. Detects the 当前 终端 emulator
 * 2. Applies 适当 配置 for 移出+Enter and Ctrl+Enter support
 * 3. 创建 backups of 配置 文件 before modifying them
 *
 * @returns Promise<TerminalSetupResult> 结果 对象 with 成功 状态 and 消息
 *
 * @example
 * 常量 结果 = 等待 terminalSetup();
 * if (结果.成功) {
 *   console.日志(结果.消息);
 *   if (结果.requiresRestart) {
 *     console.日志('Please 重启 your 终端');
 *   }
 * }
 */
export async function terminalSetup(): Promise<TerminalSetupResult> {
  // 检查 if 终端 already has optimal keyboard support
  if (terminalCapabilityManager.isKittyProtocolEnabled()) {
    return {
      success: true,
      message:
        'Your terminal is already configured for an optimal experience with multiline input (Shift+Enter and Ctrl+Enter).',
    };
  }

  const terminal = await detectTerminal();

  if (!terminal) {
    return {
      success: false,
      message:
        'Could not detect terminal type. Supported terminals: VS Code, Cursor, Windsurf, and Antigravity.',
    };
  }

  const terminalData = getSupportedTerminalData(terminal);
  if (!terminalData) {
    return {
      success: false,
      message: `Terminal "${terminal}" is not supported yet.`,
    };
  }

  return configureVSCodeStyle(terminalData.terminalName, terminalData.appName);
}

export const TERMINAL_SETUP_CONSENT_MESSAGE =
  'Gemini CLI works best with Shift+Enter/Ctrl+Enter for multiline input. ' +
  'Would you like to automatically configure your terminal keybindings?';

export function formatTerminalSetupResultMessage(
  result: TerminalSetupResult,
): string {
  let content = result.message;
  if (result.requiresRestart) {
    content +=
      '\n\nPlease restart your terminal for the changes to take effect.';
  }
  return content;
}

interface UseTerminalSetupPromptParams {
  addConfirmUpdateExtensionRequest: (request: ConfirmationRequest) => void;
  addItem: AddItemFn;
}

/**
 * 钩子 that shows a 一次性 prompt to 运行 /终端-setup when it would help.
 */
export function useTerminalSetupPrompt({
  addConfirmUpdateExtensionRequest,
  addItem,
}: UseTerminalSetupPromptParams): void {
  useEffect(() => {
    const hasBeenPrompted = persistentState.get('terminalSetupPromptShown');
    if (hasBeenPrompted) {
      return;
    }

    let cancelled = false;

    // eslint-禁用-下一个-line @typescript-eslint/no-floating-promises
    (async () => {
      const shouldPrompt = await shouldPromptForTerminalSetup();
      if (!shouldPrompt || cancelled) return;

      persistentState.set('terminalSetupPromptShown', true);

      const confirmed = await requestConsentInteractive(
        TERMINAL_SETUP_CONSENT_MESSAGE,
        addConfirmUpdateExtensionRequest,
      );

      if (!confirmed || cancelled) return;

      const result = await terminalSetup();
      if (cancelled) return;
      addItem(
        {
          type: result.success ? 'info' : 'error',
          text: formatTerminalSetupResultMessage(result),
        },
        Date.now(),
      );
    })();

    return () => {
      cancelled = true;
    };
  }, [addConfirmUpdateExtensionRequest, addItem]);
}
