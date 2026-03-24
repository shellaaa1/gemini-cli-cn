/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  TestRig,
  createToolCallErrorMessage,
  printDebugInfo,
  assertModelHasOutput,
  checkModelOutputContent,
} from './test-helper.js';

describe('write_file', () => {
  let rig: TestRig;

  beforeEach(() => {
    rig = new TestRig();
  });

  afterEach(async () => await rig.cleanup());

  it('should be able to write a joke to a file', async () => {
    await rig.setup('should be able to write a joke to a file', {
      settings: { tools: { core: ['write_file', 'read_file'] } },
    });
    const prompt = `show me an example of using the write tool. put a dad joke in dad.txt`;

    const result = await rig.run({ args: prompt });

    const foundToolCall = await rig.waitForToolCall('write_file');

    // 添加调试信息
    if (!foundToolCall) {
      printDebugInfo(rig, result);
    }

    const allTools = rig.readToolLogs();
    expect(
      foundToolCall,
      createToolCallErrorMessage(
        'write_file',
        allTools.map((t) => t.toolRequest.name),
        result,
      ),
    ).toBeTruthy();

    assertModelHasOutput(result);
    checkModelOutputContent(result, {
      expectedContent: 'dad.txt',
      testName: 'Write file test',
    });

    const newFilePath = 'dad.txt';

    const newFileContent = rig.readFile(newFilePath);

    // 添加文件内容调试信息
    if (newFileContent === '') {
      console.error('File was created but is empty');
      console.error(
        'Tool calls:',
        rig.readToolLogs().map((t) => ({
          name: t.toolRequest.name,
          args: t.toolRequest.args,
        })),
      );
    }

    expect(newFileContent).not.toBe('');

    // 如果启用详细模式，记录成功信息
    vi.stubEnv('VERBOSE', 'true');
    if (process.env['VERBOSE'] === 'true') {
      console.log(
        'File created successfully with content:',
        newFileContent.substring(0, 100) + '...',
      );
    }
  });
});
