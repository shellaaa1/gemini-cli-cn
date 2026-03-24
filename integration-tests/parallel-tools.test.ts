/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestRig } from './test-helper.js';
import { join } from 'node:path';
import fs from 'node:fs';

describe('Parallel Tool Execution Integration', () => {
  let rig: TestRig;

  beforeEach(() => {
    rig = new TestRig();
  });

  afterEach(async () => {
    await rig.cleanup();
  });

  it('should execute [read, read, write, read, read] in correct waves with user approval', async () => {
    rig.setup('parallel-wave-execution', {
      fakeResponsesPath: join(import.meta.dirname, 'parallel-tools.responses'),
      settings: {
        tools: {
          core: ['read_file', 'write_file'],
          approval: 'ASK', // Disable YOLO mode to show permission prompts
          confirmationRequired: ['write_file'],
        },
      },
    });

    rig.createFile('file1.txt', 'c1');
    rig.createFile('file2.txt', 'c2');
    rig.createFile('file3.txt', 'c3');
    rig.createFile('file4.txt', 'c4');
    rig.sync();

    const run = await rig.runInteractive({ approvalMode: 'default' });

    // 1. 触发波次
    await run.type('ok');
    await run.type('\r');

    // 3. 等待 write_file 提示。
    await run.expectText('Allow', 5000);

    // 4. 按 Enter 批准 write_file。
    await run.type('y');
    await run.type('\r');

    // 5. 等待最终的模型响应
    await run.expectText('All waves completed successfully.', 5000);

    // 验证所有工具调用都已成功记录
    await rig.expectToolCallSuccess(['write_file']);
    const toolLogs = rig.readToolLogs();

    const readFiles = toolLogs.filter(
      (l) => l.toolRequest.name === 'read_file',
    );
    const writeFiles = toolLogs.filter(
      (l) => l.toolRequest.name === 'write_file',
    );

    expect(readFiles.length).toBe(4);
    expect(writeFiles.length).toBe(1);
    expect(toolLogs.every((l) => l.toolRequest.success)).toBe(true);

    // 检查 output.txt 是否实际写入
    expect(fs.readFileSync(join(rig.testDir!, 'output.txt'), 'utf8')).toBe(
      'wave2',
    );
  });
});
