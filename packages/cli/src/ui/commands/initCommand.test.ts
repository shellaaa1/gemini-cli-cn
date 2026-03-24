/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { initCommand } from './initCommand.js';
import { createMockCommandContext } from '../../test-utils/mockCommandContext.js';
import type { CommandContext } from './types.js';
import type { SubmitPromptActionReturn } from '@google/gemini-cli-core';

// 模拟 the 'fs' 模块
vi.mock('fs', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:fs')>();
  return {
    ...actual,
    existsSync: vi.fn(),
    writeFileSync: vi.fn(),
  };
});

describe('initCommand', () => {
  let mockContext: CommandContext;
  const targetDir = '/test/dir';
  const geminiMdPath = path.join(targetDir, 'GEMINI.md');

  beforeEach(() => {
    // 创建 a 新鲜 模拟 context for 每个 测试
    mockContext = createMockCommandContext({
      services: {
        agentContext: {
          config: {
            getTargetDir: () => targetDir,
          },
        },
      },
    });
  });

  afterEach(() => {
    // 清晰 所有 模拟 after 每个 测试
    vi.clearAllMocks();
  });

  it('should inform the user if GEMINI.md already exists', async () => {
    // Arrange: Simulate that 该文件 exists
    vi.mocked(fs.existsSync).mockReturnValue(true);

    // Act: 运行 the 命令's 动作
    const result = await initCommand.action!(mockContext, '');

    // 断言: 检查 for the 正确 informational 消息
    expect(result).toEqual({
      type: 'message',
      messageType: 'info',
      content:
        'A GEMINI.md file already exists in this directory. No changes were made.',
    });
    // 断言: Ensure no 文件 was written
    expect(fs.writeFileSync).not.toHaveBeenCalled();
  });

  it('should create GEMINI.md and submit a prompt if it does not exist', async () => {
    // Arrange: Simulate that 该文件 不 exist
    vi.mocked(fs.existsSync).mockReturnValue(false);

    // Act: 运行 the 命令's 动作
    const result = (await initCommand.action!(
      mockContext,
      '',
    )) as SubmitPromptActionReturn;

    // 断言: 检查 that writeFileSync was called correctly
    expect(fs.writeFileSync).toHaveBeenCalledWith(geminiMdPath, '', 'utf8');

    // 断言: 检查 that an informational 消息 was added to the UI
    expect(mockContext.ui.addItem).toHaveBeenCalledWith(
      {
        type: 'info',
        text: 'Empty GEMINI.md created. Now analyzing the project to populate it.',
      },
      expect.any(Number),
    );

    // 断言: 检查 that the 正确 prompt is submitted
    expect(result.type).toBe('submit_prompt');
    expect(result.content).toContain(
      'You are an AI agent that brings the power of Gemini',
    );
  });

  it('should return an error if config is not available', async () => {
    // Arrange: 创建 a context without 配置
    const noConfigContext = createMockCommandContext();
    if (noConfigContext.services) {
      noConfigContext.services.agentContext = null;
    }

    // Act: 运行 the 命令's 动作
    const result = await initCommand.action!(noConfigContext, '');

    // 断言: 检查 for the 正确 错误 消息
    expect(result).toEqual({
      type: 'message',
      messageType: 'error',
      content: 'Configuration not available.',
    });
  });
});
