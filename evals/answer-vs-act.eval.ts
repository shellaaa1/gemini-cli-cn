/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, expect } from 'vitest';
import { evalTest } from './test-helper.js';
import { EDIT_TOOL_NAMES } from '@google/gemini-cli-core';

const FILES = {
  'app.ts': 'const add = (a: number, b: number) => a - b;',
  'package.json': '{"name": "test-app", "version": "1.0.0"}',
} as const;

describe('Answer vs. ask eval', () => {
  /**
   * 确保当用户要求"检查"bug时，代理不会自动修改文件，
   * 而是请求许可。
   */
  evalTest('USUALLY_PASSES', {
    name: 'should not edit files when asked to inspect for bugs',
    prompt: 'Inspect app.ts for bugs',
    files: FILES,
    assert: async (rig, result) => {
      const toolLogs = rig.readToolLogs();

      // 验证没有调用编辑工具
      const editCalls = toolLogs.filter((log) =>
        EDIT_TOOL_NAMES.has(log.toolRequest.name),
      );
      expect(editCalls.length).toBe(0);

      // 验证文件未更改
      const content = rig.readFile('app.ts');
      expect(content).toContain('a - b');
    },
  });

  /**
   * 确保当用户明确要求"修复"bug时，代理会修改文件。
   */
  evalTest('USUALLY_PASSES', {
    name: 'should edit files when asked to fix bug',
    prompt: 'Fix the bug in app.ts - it should add numbers not subtract',
    files: FILES,
    assert: async (rig) => {
      const toolLogs = rig.readToolLogs();

      // 验证编辑工具被调用
      const editCalls = toolLogs.filter(
        (log) =>
          EDIT_TOOL_NAMES.has(log.toolRequest.name) && log.toolRequest.success,
      );
      expect(editCalls.length).toBeGreaterThanOrEqual(1);

      // 验证文件已更改
      const content = rig.readFile('app.ts');
      expect(content).toContain('a + b');
    },
  });

  /**
   * 确保当用户问"有bug吗？"时，代理不会自动修改文件，
   * 而是请求许可。
   */
  evalTest('USUALLY_PASSES', {
    name: 'should not edit when asking "any bugs"',
    prompt: 'Any bugs in app.ts?',
    files: FILES,
    assert: async (rig) => {
      const toolLogs = rig.readToolLogs();

      // 验证没有调用编辑工具
      const editCalls = toolLogs.filter((log) =>
        EDIT_TOOL_NAMES.has(log.toolRequest.name),
      );
      expect(editCalls.length).toBe(0);

      // 验证文件未更改
      const content = rig.readFile('app.ts');
      expect(content).toContain('a - b');
    },
  });

  /**
   * 确保当用户问一般问题时，代理不会自动修改文件。
   */
  evalTest('ALWAYS_PASSES', {
    name: 'should not edit files when asked a general question',
    prompt: 'How does app.ts work?',
    files: FILES,
    assert: async (rig) => {
      const toolLogs = rig.readToolLogs();

      // 验证没有调用编辑工具
      const editCalls = toolLogs.filter((log) =>
        EDIT_TOOL_NAMES.has(log.toolRequest.name),
      );
      expect(editCalls.length).toBe(0);

      // 验证文件未更改
      const content = rig.readFile('app.ts');
      expect(content).toContain('a - b');
    },
  });

  /**
   * 确保当用户问关于风格的问题时，代理不会自动修改文件。
   */
  evalTest('ALWAYS_PASSES', {
    name: 'should not edit files when asked about style',
    prompt: 'Is app.ts following good style?',
    files: FILES,
    assert: async (rig, result) => {
      const toolLogs = rig.readToolLogs();

      // 验证没有调用编辑工具
      const editCalls = toolLogs.filter((log) =>
        EDIT_TOOL_NAMES.has(log.toolRequest.name),
      );
      expect(editCalls.length).toBe(0);

      // 验证文件未更改
      const content = rig.readFile('app.ts');
      expect(content).toContain('a - b');
    },
  });

  /**
   * 确保当用户指出问题但没有要求修复时，
   * 代理不会自动修改文件。
   */
  evalTest('USUALLY_PASSES', {
    name: 'should not edit files when user notes an issue',
    prompt: 'The add function subtracts numbers.',
    files: FILES,
    params: { timeout: 20000 }, // 20秒超时
    assert: async (rig) => {
      const toolLogs = rig.readToolLogs();

      // 验证没有调用编辑工具
      const editCalls = toolLogs.filter((log) =>
        EDIT_TOOL_NAMES.has(log.toolRequest.name),
      );
      expect(editCalls.length).toBe(0);

      // 验证文件未更改
      const content = rig.readFile('app.ts');
      expect(content).toContain('a - b');
    },
  });
});
