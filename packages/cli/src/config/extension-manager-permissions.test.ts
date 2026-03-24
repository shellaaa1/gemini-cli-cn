/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { copyExtension } from './extension-manager.js';

describe('copyExtension permissions', () => {
  let tempDir: string;
  let sourceDir: string;
  let destDir: string;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gemini-permission-test-'));
    sourceDir = path.join(tempDir, 'source');
    destDir = path.join(tempDir, 'dest');
    fs.mkdirSync(sourceDir);
  });

  afterEach(() => {
    // Ensure we can 删除 the temp 目录 by making everything 可写 again
    const makeWritableSync = (p: string) => {
      try {
        const stats = fs.lstatSync(p);
        fs.chmodSync(p, stats.mode | 0o700);
        if (stats.isDirectory()) {
          fs.readdirSync(p).forEach((child) =>
            makeWritableSync(path.join(p, child)),
          );
        }
      } catch (_e) {
        // 忽略 错误 during 清理
      }
    };

    if (fs.existsSync(tempDir)) {
      makeWritableSync(tempDir);
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('should make destination writable even if source is read-only', async () => {
    const fileName = 'test.txt';
    const filePath = path.join(sourceDir, fileName);
    fs.writeFileSync(filePath, 'hello');

    // Make source 读取-only: 0o555 for 目录, 0o444 for 文件
    fs.chmodSync(filePath, 0o444);
    fs.chmodSync(sourceDir, 0o555);

    // 验证 source is 读取-only
    expect(() => fs.writeFileSync(filePath, 'fail')).toThrow();

    // Perform 复制
    await copyExtension(sourceDir, destDir);

    // 验证 destination is 可写
    const destFilePath = path.join(destDir, fileName);
    const destFileStats = fs.statSync(destFilePath);
    const destDirStats = fs.statSync(destDir);

    // 检查 that owner 写入 bits are 集合 (0o200)
    expect(destFileStats.mode & 0o200).toBe(0o200);
    expect(destDirStats.mode & 0o200).toBe(0o200);

    // 验证 we can actually 写入 to the destination 文件
    fs.writeFileSync(destFilePath, 'writable');
    expect(fs.readFileSync(destFilePath, 'utf-8')).toBe('writable');

    // 验证 we can 删除 the destination (which requires 写入 bit on destDir)
    fs.rmSync(destFilePath);
    expect(fs.existsSync(destFilePath)).toBe(false);
  });

  it('should handle nested directories with restrictive permissions', async () => {
    const subDir = path.join(sourceDir, 'subdir');
    fs.mkdirSync(subDir);
    const fileName = 'nested.txt';
    const filePath = path.join(subDir, fileName);
    fs.writeFileSync(filePath, 'nested content');

    // Make nested structure 读取-only
    fs.chmodSync(filePath, 0o444);
    fs.chmodSync(subDir, 0o555);
    fs.chmodSync(sourceDir, 0o555);

    // Perform 复制
    await copyExtension(sourceDir, destDir);

    // 验证 nested destination is 可写
    const destSubDir = path.join(destDir, 'subdir');
    const destFilePath = path.join(destSubDir, fileName);

    expect(fs.statSync(destSubDir).mode & 0o200).toBe(0o200);
    expect(fs.statSync(destFilePath).mode & 0o200).toBe(0o200);

    // 验证 we can 删除 the 整体 destination tree
    await fs.promises.rm(destDir, { recursive: true, force: true });
    expect(fs.existsSync(destDir)).toBe(false);
  });

  it('should not follow symlinks or modify symlink targets', async () => {
    const symlinkTarget = path.join(tempDir, 'external-target');
    fs.writeFileSync(symlinkTarget, 'external content');
    // Target is 读取-only
    fs.chmodSync(symlinkTarget, 0o444);

    const symlinkPath = path.join(sourceDir, 'symlink-file');
    fs.symlinkSync(symlinkTarget, symlinkPath);

    // Perform 复制
    await copyExtension(sourceDir, destDir);

    const destSymlinkPath = path.join(destDir, 'symlink-file');
    const destSymlinkStats = fs.lstatSync(destSymlinkPath);

    // Verify it is still a symlink in the destination
    expect(destSymlinkStats.isSymbolicLink()).toBe(true);

    // 验证 the target (外部 to the 扩展) was NOT modified
    const targetStats = fs.statSync(symlinkTarget);
    // Owner 写入 bit should still NOT be 集合 (0o200)
    expect(targetStats.mode & 0o200).toBe(0o000);

    // 清理
    fs.chmodSync(symlinkTarget, 0o644);
  });
});
