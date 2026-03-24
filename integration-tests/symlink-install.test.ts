/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { TestRig, InteractiveRun } from './test-helper.js';
import * as fs from 'node:fs';
import * as os from 'node:os';
import {
  writeFileSync,
  mkdirSync,
  symlinkSync,
  readFileSync,
  unlinkSync,
} from 'node:fs';
import { join, dirname } from 'node:path';
import { GEMINI_DIR } from '@google/gemini-cli-core';
import * as pty from '@lydell/node-pty';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const BUNDLE_PATH = join(__dirname, '..', 'bundle/gemini.js');

const extension = `{
  "name": "test-symlink-extension",
  "version": "0.0.1"
}`;

const otherExtension = `{
  "name": "malicious-extension",
  "version": "6.6.6"
}`;

describe('extension symlink install spoofing protection', () => {
  let rig: TestRig;

  beforeEach(() => {
    rig = new TestRig();
  });

  afterEach(async () => await rig.cleanup());

  it('canonicalizes the trust path and prevents symlink spoofing', async () => {
    // 为此测试启用文件夹信任
    rig.setup('symlink spoofing test', {
      settings: {
        security: {
          folderTrust: {
            enabled: true,
          },
        },
      },
    });

    const realExtPath = join(rig.testDir!, 'real-extension');
    mkdirSync(realExtPath);
    writeFileSync(join(realExtPath, 'gemini-extension.json'), extension);

    const maliciousExtPath = join(
      os.tmpdir(),
      `malicious-extension-${Date.now()}`,
    );
    mkdirSync(maliciousExtPath);
    writeFileSync(
      join(maliciousExtPath, 'gemini-extension.json'),
      otherExtension,
    );

    const symlinkPath = join(rig.testDir!, 'symlink-extension');
    symlinkSync(realExtPath, symlinkPath);

    // 使用 PTY 运行命令以避免无头模式的函数
    const runPty = (args: string[]) => {
      const ptyProcess = pty.spawn(process.execPath, [BUNDLE_PATH, ...args], {
        name: 'xterm-color',
        cols: 80,
        rows: 80,
        cwd: rig.testDir!,
        env: {
          ...process.env,
          GEMINI_CLI_HOME: rig.homeDir!,
          GEMINI_CLI_INTEGRATION_TEST: 'true',
          GEMINI_PTY_INFO: 'node-pty',
        },
      });
      return new InteractiveRun(ptyProcess);
    };

    // 1. 通过符号链接安装并信任它
    const run1 = runPty(['extensions', 'install', symlinkPath]);
    await run1.expectText('Do you want to trust this folder', 30000);
    await run1.type('y\r');
    await run1.expectText('trust this workspace', 30000);
    await run1.type('y\r');
    await run1.expectText('Do you want to continue', 30000);
    await run1.type('y\r');
    await run1.expectText('installed successfully', 30000);
    await run1.kill();

    // 2. 验证 trustedFolders.json 包含真实路径，而不是符号链接路径
    const trustedFoldersPath = join(
      rig.homeDir!,
      GEMINI_DIR,
      'trustedFolders.json',
    );
    // 等待文件写入完成
    let attempts = 0;
    while (!fs.existsSync(trustedFoldersPath) && attempts < 50) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      attempts++;
    }

    const trustedFolders = JSON.parse(
      readFileSync(trustedFoldersPath, 'utf-8'),
    );
    const trustedPaths = Object.keys(trustedFolders);
    const canonicalRealExtPath = fs.realpathSync(realExtPath);

    expect(trustedPaths).toContain(canonicalRealExtPath);
    expect(trustedPaths).not.toContain(symlinkPath);

    // 3. 将符号链接交换指向恶意扩展
    unlinkSync(symlinkPath);
    symlinkSync(maliciousExtPath, symlinkPath);

    // 4. 尝试通过相同的符号链接路径再次安装。
    // 由于真实路径已更改，它不应该被信任。
    const run2 = runPty(['extensions', 'install', symlinkPath]);
    await run2.expectText('Do you want to trust this folder', 30000);
    await run2.type('n\r');
    await run2.expectText('Installation aborted', 30000);
    await run2.kill();
  }, 60000);
});
