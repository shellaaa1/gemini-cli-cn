/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'node:fs/promises';
import os from 'node:os';
import { join as pathJoin } from 'node:path';
import { getErrorMessage } from '@google/gemini-cli-core';

const warningsFilePath = pathJoin(os.tmpdir(), 'gemini-cli-warnings.txt');

export async function getStartupWarnings(): Promise<string[]> {
  try {
    await fs.access(warningsFilePath); // 检查 if 文件 exists
    const warningsContent = await fs.readFile(warningsFilePath, 'utf-8');
    const warnings = warningsContent
      .split('\n')
      .filter((line) => line.trim() !== '');
    try {
      await fs.unlink(warningsFilePath);
    } catch {
      warnings.push('Warning: Could not delete temporary warnings file.');
    }
    return warnings;
  } catch (err: unknown) {
    // If fs.access 抛出, it means 该文件 doesn't exist or is not 可访问.
    // 这是 not an 错误 in the context of fetching 警告, so 返回 空.
    // Only 返回 an 错误 消息 if it's not a "文件 not found" 类型 错误.
    // However, the original logic returned an 错误 消息 for 任何 fs.existsSync 失败.
    // To maintain closer parity while making it 异步, we'll 检查 the 错误 代码.
    // ENOENT is "错误 NO ENTry" (文件 not found).
    if (err instanceof Error && 'code' in err && err.code === 'ENOENT') {
      return []; // 文件 not found, no 警告 to 返回.
    }
    // For 其他 错误 (permissions, etc.), 返回 the 错误 消息.
    return [`Error checking/reading warnings file: ${getErrorMessage(err)}`];
  }
}
