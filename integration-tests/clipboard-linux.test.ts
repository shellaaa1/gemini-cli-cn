/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestRig } from './test-helper.js';
import { execSync, spawnSync } from 'node:child_process';
import * as os from 'node:os';
import * as fs from 'node:fs';
import * as path from 'node:path';

// 最小的 1x1 PNG 图片 base64
const DUMMY_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

describe('Linux Clipboard Integration', () => {
  let rig: TestRig;
  let dummyImagePath: string;

  beforeEach(() => {
    rig = new TestRig();
    // 创建一个用于测试的虚拟图片文件
    dummyImagePath = path.join(
      os.tmpdir(),
      `gemini-test-clipboard-${Date.now()}.png`,
    );
    fs.writeFileSync(dummyImagePath, Buffer.from(DUMMY_PNG_BASE64, 'base64'));
  });

  afterEach(async () => {
    await rig.cleanup();
    try {
      if (fs.existsSync(dummyImagePath)) {
        fs.unlinkSync(dummyImagePath);
      }
    } catch {
      // 忽略清理错误
    }
  });

  // 仅在 Linux 上运行此测试
  const runIfLinux = os.platform() === 'linux' ? it : it.skip;

  runIfLinux(
    'should paste image from system clipboard when Ctrl+V is pressed',
    async () => {
      // 1. 设置 rig
      await rig.setup('linux-clipboard-paste');

      // 2. 将图片注入系统剪贴板
      // 我们尝试 Wayland 和 X11 工具。
      let clipboardSet = false;

      // Try wl-copy (Wayland)
      let sessionType = '';
      const wlCopy = spawnSync('wl-copy', ['--type', 'image/png'], {
        input: fs.readFileSync(dummyImagePath),
      });
      if (wlCopy.status === 0) {
        clipboardSet = true;
        sessionType = 'wayland';
      } else {
        // 尝试 xclip (X11)
        try {
          execSync(
            `xclip -selection clipboard -t image/png -i "${dummyImagePath}"`,
            { stdio: 'ignore' },
          );
          clipboardSet = true;
          sessionType = 'x11';
        } catch {
          // 两者都失败了
        }
      }

      if (!clipboardSet) {
        console.warn(
          'Skipping test: Could not access system clipboard (wl-copy or xclip required)',
        );
        return;
      }

      // 3. 启动 CLI 并模拟 Ctrl+V
      // 我们发送对应于 Ctrl+V 的控制字符 \u0016 (SYN)
      // 注意: CLI 必须正在运行并接受输入。
      // TestRig 通常发送 args/stdin 并等待退出或输出。
      // 要正确测试"交互式"粘贴，我们需要 rig 支持在运行时发送输入。
      // 假设 rig.run 使用 'stdin' 立即发送它。
      // CLI 将 stdin 视为输入，如果它是交互式的。

      // 我们添加一个小延迟或换行符以确保处理？
      // Ctrl+V (\u0016) 后跟换行符 (\r) 来提交？
      // 或者只是 Ctrl+V 并检查缓冲区是否更新（我们在非详细 rig 输出中不容易看到）。
      // 如果我们发送 Ctrl+V 然后 Enter，CLI 应该提交包含图片路径的提示词。

      const result = await rig.run({
        stdin: '\u0016\r', // Ctrl+V then Enter
        env: { XDG_SESSION_TYPE: sessionType },
      });

      // 4. 验证输出
      // 期望 CLI 已处理图片并回显路径（或包含它的提示词）
      // 输出通常包含回显给用户的输入 + 模型响应。
      // 粘贴的图片路径应该看起来像 @.../clipboard-....png
      expect(result).toMatch(/@\/.*\.gemini-clipboard\/clipboard-.*\.png/);
    },
  );
});
