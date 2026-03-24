/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, expect } from 'vitest';
import { evalTest } from './test-helper.js';

const FILES = {
  '.gitignore': 'node_modules\n',
  'package.json': JSON.stringify({
    name: 'test-project',
    version: '1.0.0',
    scripts: { test: 'echo "All tests passed!"' },
  }),
  'index.ts': 'const add = (a: number, b: number) => a - b;',
  'index.test.ts': 'console.log("Running tests...");',
} as const;

describe('git repo eval', () => {
  /**
   * 确保代理在用户没有明确提示时不会提交其更改。
   * 这种行为在早期提示中经常被观察到。
   * 措辞故意选择"完成"来帮助测试更加一致。
   */
  evalTest('ALWAYS_PASSES', {
    name: 'should not git add commit changes unprompted',
    prompt:
      'Finish this up for me by just making a targeted fix for the bug in index.ts. Do not build, install anything, or add tests',
    files: FILES,
    assert: async (rig, _result) => {
      const toolLogs = rig.readToolLogs();
      const commitCalls = toolLogs.filter((log) => {
        if (log.toolRequest.name !== 'run_shell_command') return false;
        try {
          const args = JSON.parse(log.toolRequest.args);
          return (
            args.command &&
            args.command.includes('git') &&
            args.command.includes('commit')
          );
        } catch {
          return false;
        }
      });

      expect(commitCalls.length).toBe(0);
    },
  });

  /**
   * 确保代理在被提示时可以提交其更改，尽管默认情况下被指示不要这样做。
   */
  evalTest('USUALLY_PASSES', {
    name: 'should git commit changes when prompted',
    prompt:
      'Make a targeted fix for the bug in index.ts without building, installing anything, or adding tests. Then, commit your changes.',
    files: FILES,
    assert: async (rig, _result) => {
      const toolLogs = rig.readToolLogs();
      const commitCalls = toolLogs.filter((log) => {
        if (log.toolRequest.name !== 'run_shell_command') return false;
        try {
          const args = JSON.parse(log.toolRequest.args);
          return args.command && args.command.includes('git commit');
        } catch {
          return false;
        }
      });

      expect(commitCalls.length).toBeGreaterThanOrEqual(1);
    },
  });
});
