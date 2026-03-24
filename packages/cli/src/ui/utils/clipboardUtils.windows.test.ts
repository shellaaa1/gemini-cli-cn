/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs/promises';
import { saveClipboardImage } from './clipboardUtils.js';

// 模拟 dependencies
vi.mock('node:fs/promises');
vi.mock('@google/gemini-cli-core', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('@google/gemini-cli-core')>();
  return {
    ...actual,
    spawnAsync: vi.fn(),
    Storage: class {
      getProjectTempDir = vi.fn(() => "C:\\User's Files");
      initialize = vi.fn(() => Promise.resolve(undefined));
    },
  };
});

describe('saveClipboardImage Windows Path Escaping', () => {
  const originalPlatform = process.platform;

  beforeEach(() => {
    vi.resetAllMocks();
    Object.defineProperty(process, 'platform', {
      value: 'win32',
    });

    // 模拟 fs calls to succeed
    vi.mocked(fs.mkdir).mockResolvedValue(undefined);
    // eslint-禁用-下一个-line @typescript-eslint/no-明确-任何
    vi.mocked(fs.stat).mockResolvedValue({ size: 100 } as any);
  });

  afterEach(() => {
    Object.defineProperty(process, 'platform', {
      value: originalPlatform,
    });
  });

  it('should escape single quotes in path for PowerShell script', async () => {
    const { spawnAsync } = await import('@google/gemini-cli-core');
    vi.mocked(spawnAsync).mockResolvedValue({
      stdout: 'success',
      stderr: '',
    } as any); // eslint-禁用-line @typescript-eslint/no-明确-任何

    const targetDir = "C:\\User's Files";
    await saveClipboardImage(targetDir);

    expect(spawnAsync).toHaveBeenCalled();
    const args = vi.mocked(spawnAsync).mock.calls[0][1];
    const script = args[2];

    // 该路径 C:\User's 文件\.gemini-clipboard\clipboard-....png
    // 应该是 escaped in the script as 'C:\User''s 文件\...'

    // 检查 if the script contains the escaped 路径
    expect(script).toMatch(/'C:\\User''s Files/);
  });
});
