/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppRig } from '../packages/cli/src/test-utils/AppRig.js';
import {
  type EvalPolicy,
  runEval,
  prepareLogDir,
  symlinkNodeModules,
} from './test-helper.js';
import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_GEMINI_MODEL } from '@google/gemini-cli-core';

/**
 * 评估的配置覆盖，明确禁止工具限制字段。
 * 评估必须针对完整的默认工具集进行测试以确保真实行为。
 */
interface EvalConfigOverrides {
  /** 在评估中通过 excludeTools 限制工具是禁止的。 */
  excludeTools?: never;
  /** 在评估中通过 coreTools 限制工具是禁止的。 */
  coreTools?: never;
  /** 在评估中通过 allowedTools 限制工具是禁止的。 */
  allowedTools?: never;
  /** 在评估中通过 mainAgentTools 限制工具是禁止的。 */
  mainAgentTools?: never;
  [key: string]: unknown;
}

export interface AppEvalCase {
  name: string;
  configOverrides?: EvalConfigOverrides;
  prompt: string;
  timeout?: number;
  files?: Record<string, string>;
  setup?: (rig: AppRig) => Promise<void>;
  assert: (rig: AppRig, output: string) => Promise<void>;
}

/**
 * 使用进程内 AppRig 运行行为评估的辅助函数。
 * 这尽可能匹配 test-helper.ts 中 evalTest 的 API。
 */
export function appEvalTest(policy: EvalPolicy, evalCase: AppEvalCase) {
  const fn = async () => {
    const rig = new AppRig({
      configOverrides: {
        model: DEFAULT_GEMINI_MODEL,
        ...evalCase.configOverrides,
      },
    });

    const { logDir, sanitizedName } = await prepareLogDir(evalCase.name);
    const logFile = path.join(logDir, `${sanitizedName}.log`);

    try {
      await rig.initialize();

      const testDir = rig.getTestDir();
      symlinkNodeModules(testDir);

      // 设置初始文件
      if (evalCase.files) {
        for (const [filePath, content] of Object.entries(evalCase.files)) {
          const fullPath = path.join(testDir, filePath);
          fs.mkdirSync(path.dirname(fullPath), { recursive: true });
          fs.writeFileSync(fullPath, content);
        }
      }

      // 运行自定义设置（如果提供）（例如用于断点）
      if (evalCase.setup) {
        await evalCase.setup(rig);
      }

      // 渲染应用！
      rig.render();

      // 等待初始就绪状态
      await rig.waitForIdle();

      // 发送初始提示
      await rig.sendMessage(evalCase.prompt);

      // 运行断言。交互密集型测试可以在此处进行自己的等待/引导。
      const output = rig.getStaticOutput();
      await evalCase.assert(rig, output);
    } finally {
      const output = rig.getStaticOutput();
      if (output) {
        await fs.promises.writeFile(logFile, output);
      }
      await rig.unmount();
    }
  };

  runEval(policy, evalCase.name, fn, (evalCase.timeout ?? 60000) + 10000);
}
