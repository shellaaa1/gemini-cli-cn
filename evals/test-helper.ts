/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
import { TestRig } from '@google/gemini-cli-test-utils';
import {
  createUnauthorizedToolError,
  parseAgentMarkdown,
} from '@google/gemini-cli-core';

export * from '@google/gemini-cli-test-utils';

// 表示此测试的一致性期望。
// - ALWAYS_PASSES - 表示测试预期100%通过。这些测试通常是简单的，
//   测试具有明确提示的基本功能。例如："调用 save_memory 记住 foo" 应该相当可靠。
//   这些是防止关键行为回归的第一道防线，在每次CI中运行。
//   你可以在本地使用 'npm run test:always_passing_evals' 运行这些测试。
//
// - USUALLY_PASSES - 表示测试预期大多数情况下通过，但由于依赖
//   非确定性的提示行为和/或模糊的提示或复杂任务，可能会有一些不稳定性。
//   例如："请进行构建更改直到最后" --> 没有更明确的系统提示或用户指令，
//   代理是否应该添加到记忆中是不明确的。这些测试更多，可能通过率较低。
//   这组测试的通过/失败趋势线可以用作产品质量的一般衡量标准。
//   你可以在本地使用 'npm run test:all_evals' 运行这些测试。
//   这可能需要很长时间，不推荐。
export type EvalPolicy = 'ALWAYS_PASSES' | 'USUALLY_PASSES';

export function evalTest(policy: EvalPolicy, evalCase: EvalCase) {
  const fn = async () => {
    const rig = new TestRig();
    const { logDir, sanitizedName } = await prepareLogDir(evalCase.name);
    const activityLogFile = path.join(logDir, `${sanitizedName}.jsonl`);
    const logFile = path.join(logDir, `${sanitizedName}.log`);
    let isSuccess = false;
    try {
      rig.setup(evalCase.name, evalCase.params);

      // 符号链接 node modules 以减少引导测试项目所需的时间。
      symlinkNodeModules(rig.testDir || '');

      if (evalCase.files) {
        const acknowledgedAgents: Record<string, Record<string, string>> = {};
        const projectRoot = fs.realpathSync(rig.testDir!);

        for (const [filePath, content] of Object.entries(evalCase.files)) {
          const fullPath = path.join(rig.testDir!, filePath);
          fs.mkdirSync(path.dirname(fullPath), { recursive: true });
          fs.writeFileSync(fullPath, content);

          // 如果是代理文件，计算哈希用于确认
          if (
            filePath.startsWith('.gemini/agents/') &&
            filePath.endsWith('.md')
          ) {
            const hash = crypto
              .createHash('sha256')
              .update(content)
              .digest('hex');

            try {
              const agentDefs = await parseAgentMarkdown(fullPath, content);
              if (agentDefs.length > 0) {
                const agentName = agentDefs[0].name;
                if (!acknowledgedAgents[projectRoot]) {
                  acknowledgedAgents[projectRoot] = {};
                }
                acknowledgedAgents[projectRoot][agentName] = hash;
              }
            } catch (error) {
              console.warn(
                `Failed to parse agent for test acknowledgement: ${filePath}`,
                error,
              );
            }
          }
        }

        // 将 acknowledged_agents.json 写入主目录
        if (Object.keys(acknowledgedAgents).length > 0) {
          const ackPath = path.join(
            rig.homeDir!,
            '.gemini',
            'acknowledgments',
            'agents.json',
          );
          fs.mkdirSync(path.dirname(ackPath), { recursive: true });
          fs.writeFileSync(
            ackPath,
            JSON.stringify(acknowledgedAgents, null, 2),
          );
        }

        const execOptions = { cwd: rig.testDir!, stdio: 'inherit' as const };
        execSync('git init', execOptions);
        execSync('git config user.email "test@example.com"', execOptions);
        execSync('git config user.name "Test User"', execOptions);

        // 临时禁用交互式编辑器和 git pager
        // 以避免测试挂起。代理似乎没有
        // 始终遵守避免交互式命令的指令。
        execSync('git config core.editor "true"', execOptions);
        execSync('git config core.pager "cat"', execOptions);
        execSync('git config commit.gpgsign false', execOptions);
        execSync('git add .', execOptions);
        execSync('git commit --allow-empty -m "Initial commit"', execOptions);
      }

      const result = await rig.run({
        args: evalCase.prompt,
        approvalMode: evalCase.approvalMode ?? 'yolo',
        timeout: evalCase.timeout,
        env: {
          GEMINI_CLI_ACTIVITY_LOG_TARGET: activityLogFile,
        },
      });

      const unauthorizedErrorPrefix =
        createUnauthorizedToolError('').split("'")[0];
      if (result.includes(unauthorizedErrorPrefix)) {
        throw new Error(
          'Test failed due to unauthorized tool call in output: ' + result,
        );
      }

      await evalCase.assert(rig, result);
      isSuccess = true;
    } finally {
      if (isSuccess) {
        await fs.promises.unlink(activityLogFile).catch((err) => {
          if (err.code !== 'ENOENT') throw err;
        });
      }

      if (rig._lastRunStderr) {
        const stderrFile = path.join(logDir, `${sanitizedName}.stderr.log`);
        await fs.promises.writeFile(stderrFile, rig._lastRunStderr);
      }

      await fs.promises.writeFile(
        logFile,
        JSON.stringify(rig.readToolLogs(), null, 2),
      );
      await rig.cleanup();
    }
  };

  runEval(policy, evalCase.name, fn, evalCase.timeout);
}

/**
 * 根据策略用适当的 Vitest 'it' 或 'it.skip' 包装测试函数。
 */
export function runEval(
  policy: EvalPolicy,
  name: string,
  fn: () => Promise<void>,
  timeout?: number,
) {
  if (policy === 'USUALLY_PASSES' && !process.env['RUN_EVALS']) {
    it.skip(name, fn);
  } else {
    it(name, fn, timeout);
  }
}

export async function prepareLogDir(name: string) {
  const logDir = path.resolve(process.cwd(), 'evals/logs');
  await fs.promises.mkdir(logDir, { recursive: true });
  const sanitizedName = name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  return { logDir, sanitizedName };
}

/**
 * 将 node_modules 符号链接到测试目录，以加速需要运行工具的测试。
 */
export function symlinkNodeModules(testDir: string) {
  const rootNodeModules = path.join(process.cwd(), 'node_modules');
  const testNodeModules = path.join(testDir, 'node_modules');
  if (
    testDir &&
    fs.existsSync(rootNodeModules) &&
    !fs.existsSync(testNodeModules)
  ) {
    fs.symlinkSync(rootNodeModules, testNodeModules, 'dir');
  }
}

/**
 * 在评估中禁止的设置。评估不应该限制哪些工具可用 —
 * 它们必须针对完整的默认工具集进行测试，以确保真实行为。
 */
interface ForbiddenToolSettings {
  tools?: {
    /** 在评估中限制核心工具是禁止的。 */
    core?: never;
    [key: string]: unknown;
  };
}

export interface EvalCase {
  name: string;
  params?: {
    settings?: ForbiddenToolSettings & Record<string, unknown>;
    [key: string]: unknown;
  };
  prompt: string;
  timeout?: number;
  files?: Record<string, string>;
  approvalMode?: 'default' | 'auto_edit' | 'yolo' | 'plan';
  assert: (rig: TestRig, result: string) => Promise<void>;
}
