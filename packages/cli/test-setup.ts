/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { vi, beforeEach, afterEach } from 'vitest';
import { format } from 'node:util';
import { coreEvents } from '@google/gemini-cli-core';
import { themeManager } from './src/ui/themes/theme-manager.js';

// 取消设置 CI 环境变量，使 ink 动态渲染如同在真实终端中
if (process.env.CI !== undefined) {
  delete process.env.CI;
}

global.IS_REACT_ACT_ENVIRONMENT = true;

// 增加最大监听器数量以避免大型测试套件中的警告
coreEvents.setMaxListeners(100);

// 取消设置 NO_COLOR 环境变量以确保本地和 CI 测试运行之间的主题行为一致
if (process.env.NO_COLOR !== undefined) {
  delete process.env.NO_COLOR;
}

// 强制 ink 使用真彩色输出，以便快照始终包含颜色信息
process.env.FORCE_COLOR = '3';

// 强制使用通用快捷键提示以确保跨不同操作系统的快照稳定
process.env.FORCE_GENERIC_KEYBINDING_HINTS = 'true';

import './src/test-utils/customMatchers.js';

let consoleErrorSpy: vi.SpyInstance;
let actWarnings: Array<{ message: string; stack: string }> = [];

beforeEach(() => {
  // 重置 themeManager 状态以确保测试隔离
  themeManager.resetForTesting();

  actWarnings = [];
  consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation((...args) => {
    const firstArg = args[0];
    if (
      typeof firstArg === 'string' &&
      firstArg.includes('was not wrapped in act(...)')
    ) {
      const stackLines = (new Error().stack || '').split('\n');
      let lastReactFrameIndex = -1;

      // 查找来自 react-reconciler 的最后一帧的索引
      for (let i = 0; i < stackLines.length; i++) {
        if (stackLines[i].includes('react-reconciler')) {
          lastReactFrameIndex = i;
        }
      }

      // 如果找到了 react-reconciler 帧，从最后一个之后开始堆栈跟踪。
      // 否则，只需删除第一行（即错误消息本身）。
      const relevantStack =
        lastReactFrameIndex !== -1
          ? stackLines.slice(lastReactFrameIndex + 1).join('\n')
          : stackLines.slice(1).join('\n');

      if (relevantStack.includes('OverflowContext.tsx')) {
        return;
      }

      actWarnings.push({
        message: format(...args),
        stack: relevantStack,
      });
    }
  });
});

afterEach(() => {
  consoleErrorSpy.mockRestore();

  vi.unstubAllEnvs();

  if (actWarnings.length > 0) {
    const messages = actWarnings
      .map(({ message, stack }) => `${message}\n${stack}`)
      .join('\n\n');
    throw new Error(`测试因 "act(...)" 警告而失败:\n${messages}`);
  }
});