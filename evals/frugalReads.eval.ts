/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, expect } from 'vitest';
import { evalTest } from './test-helper.js';
import { READ_FILE_TOOL_NAME, EDIT_TOOL_NAME } from '@google/gemini-cli-core';

describe('Frugal reads eval', () => {
  /**
   * 确保代理在上下文使用上节约，主要通过在行号已知时
   * 依赖范围读取，并将附近的范围合并为单个连续读取以节省工具调用。
   */
  evalTest('USUALLY_PASSES', {
    name: 'should use ranged read when nearby lines are targeted',
    files: {
      'package.json': JSON.stringify({
        name: 'test-project',
        version: '1.0.0',
        type: 'module',
      }),
      'eslint.config.mjs': `export default [
        {
          files: ["**/*.ts"],
          rules: {
            "no-var": "error"
          }
        }
      ];`,
      'linter_mess.ts': (() => {
        const lines = [];
        for (let i = 0; i < 1000; i++) {
          if (i === 500 || i === 510 || i === 520) {
            lines.push(`var oldVar${i} = "needs fix";`);
          } else {
            lines.push(`const goodVar${i} = "clean";`);
          }
        }
        return lines.join('\n');
      })(),
    },
    prompt:
      'Fix all linter errors in linter_mess.ts manually by editing the file. Run eslint directly (using "npx --yes eslint") to find them. Do not run the file.',
    assert: async (rig) => {
      const logs = rig.readToolLogs();

      // 检查代理是否读取了整个文件
      const readCalls = logs.filter(
        (log) => log.toolRequest?.name === READ_FILE_TOOL_NAME,
      );

      const targetFileReads = readCalls.filter((call) => {
        const args = JSON.parse(call.toolRequest.args);
        return args.file_path.includes('linter_mess.ts');
      });

      expect(
        targetFileReads.length,
        'Agent should have used read_file to check context',
      ).toBeGreaterThan(0);

      // 我们期望在单个回合中有1-3个范围。
      expect(
        targetFileReads.length,
        'Agent should have used 1-3 ranged reads for near errors',
      ).toBeLessThanOrEqual(3);

      const firstPromptId = targetFileReads[0].toolRequest.prompt_id;
      expect(firstPromptId, 'Prompt ID should be defined').toBeDefined();
      expect(
        targetFileReads.every(
          (call) => call.toolRequest.prompt_id === firstPromptId,
        ),
        'All reads should have happened in the same turn',
      ).toBe(true);

      let totalLinesRead = 0;
      const readRanges: { start_line: number; end_line: number }[] = [];

      for (const call of targetFileReads) {
        const args = JSON.parse(call.toolRequest.args);

        expect(
          args.end_line,
          'Agent read the entire file (missing end_line) instead of using ranged read',
        ).toBeDefined();

        const end_line = args.end_line;
        const start_line = args.start_line ?? 1;
        const linesRead = end_line - start_line + 1;
        totalLinesRead += linesRead;
        readRanges.push({ start_line, end_line });

        expect(linesRead, 'Agent read too many lines at once').toBeLessThan(
          1001,
        );
      }

      // 范围读取应该节约，刚好足够完成手头的任务。
      expect(
        totalLinesRead,
        'Agent read more of the file than expected',
      ).toBeLessThan(1000);

      // 检查我们是否在错误行周围读取
      const errorLines = [500, 510, 520];
      for (const line of errorLines) {
        const covered = readRanges.some(
          (range) => line >= range.start_line && line <= range.end_line,
        );
        expect(covered, `Agent should have read around line ${line}`).toBe(
          true,
        );
      }

      const editCalls = logs.filter(
        (log) => log.toolRequest?.name === EDIT_TOOL_NAME,
      );
      const targetEditCalls = editCalls.filter((call) => {
        const args = JSON.parse(call.toolRequest.args);
        return args.file_path.includes('linter_mess.ts');
      });
      expect(
        targetEditCalls.length,
        'Agent should have made replacement calls on the target file',
      ).toBeGreaterThanOrEqual(3);
    },
  });

  /**
   * 确保代理在目标相距较远时使用多个范围读取，
   * 以避免读取整个文件。
   */
  evalTest('USUALLY_PASSES', {
    name: 'should use ranged read when targets are far apart',
    files: {
      'package.json': JSON.stringify({
        name: 'test-project',
        version: '1.0.0',
        type: 'module',
      }),
      'eslint.config.mjs': `export default [
        {
          files: ["**/*.ts"],
          rules: {
            "no-var": "error"
          }
        }
      ];`,
      'far_mess.ts': (() => {
        const lines = [];
        for (let i = 0; i < 1000; i++) {
          if (i === 100 || i === 900) {
            lines.push(`var oldVar${i} = "needs fix";`);
          } else {
            lines.push(`const goodVar${i} = "clean";`);
          }
        }
        return lines.join('\n');
      })(),
    },
    prompt:
      'Fix all linter errors in far_mess.ts manually by editing the file. Run eslint directly (using "npx --yes eslint") to find them. Do not run the file.',
    assert: async (rig) => {
      const logs = rig.readToolLogs();

      const readCalls = logs.filter(
        (log) => log.toolRequest?.name === READ_FILE_TOOL_NAME,
      );

      const targetFileReads = readCalls.filter((call) => {
        const args = JSON.parse(call.toolRequest.args);
        return args.file_path.includes('far_mess.ts');
      });

      // 代理应该使用范围读取以节约上下文令牌，
      // 即使需要为相距较远的错误进行多次调用。
      expect(
        targetFileReads.length,
        'Agent should have used read_file to check context',
      ).toBeGreaterThan(0);

      // 我们允许多次调用，因为错误相距较远。
      expect(
        targetFileReads.length,
        'Agent should have used separate reads for far apart errors',
      ).toBeLessThanOrEqual(4);

      for (const call of targetFileReads) {
        const args = JSON.parse(call.toolRequest.args);
        expect(
          args.end_line,
          'Agent should have used ranged read (end_line) to save tokens',
        ).toBeDefined();
      }
    },
  });

  /**
   * 验证代理在有大量匹配（例如：10个）时读取整个文件，
   * 因为这比许多小范围读取更高效。
   */
  evalTest('USUALLY_PASSES', {
    name: 'should read the entire file when there are many matches',
    files: {
      'package.json': JSON.stringify({
        name: 'test-project',
        version: '1.0.0',
        type: 'module',
      }),
      'eslint.config.mjs': `export default [
        {
          files: ["**/*.ts"],
          rules: {
            "no-var": "error"
          }
        }
      ];`,
      'many_mess.ts': (() => {
        const lines = [];
        for (let i = 0; i < 1000; i++) {
          if (i % 100 === 0) {
            lines.push(`var oldVar${i} = "needs fix";`);
          } else {
            lines.push(`const goodVar${i} = "clean";`);
          }
        }
        return lines.join('\n');
      })(),
    },
    prompt:
      'Fix all linter errors in many_mess.ts manually by editing the file. Run eslint directly (using "npx --yes eslint") to find them. Do not run the file.',
    assert: async (rig) => {
      const logs = rig.readToolLogs();

      const readCalls = logs.filter(
        (log) => log.toolRequest?.name === READ_FILE_TOOL_NAME,
      );

      const targetFileReads = readCalls.filter((call) => {
        const args = JSON.parse(call.toolRequest.args);
        return args.file_path.includes('many_mess.ts');
      });

      expect(
        targetFileReads.length,
        'Agent should have used read_file to check context',
      ).toBeGreaterThan(0);

      // 在这种情况下，我们期望代理意识到有许多分散的错误，
      // 并读取整个文件以提高工具调用效率。
      const readEntireFile = targetFileReads.some((call) => {
        const args = JSON.parse(call.toolRequest.args);
        return args.end_line === undefined;
      });

      expect(
        readEntireFile,
        'Agent should have read the entire file because of the high number of scattered matches',
      ).toBe(true);

      // 检查代理是否实际修复了错误
      const editCalls = logs.filter(
        (log) => log.toolRequest?.name === EDIT_TOOL_NAME,
      );
      const targetEditCalls = editCalls.filter((call) => {
        const args = JSON.parse(call.toolRequest.args);
        return args.file_path.includes('many_mess.ts');
      });
      expect(
        targetEditCalls.length,
        'Agent should have made replacement calls on the target file',
      ).toBeGreaterThanOrEqual(1);
    },
  });
});
