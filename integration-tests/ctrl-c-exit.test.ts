/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as os from 'node:os';
import { TestRig } from './test-helper.js';

describe('Ctrl+C exit', () => {
  let rig: TestRig;

  beforeEach(() => {
    rig = new TestRig();
  });

  afterEach(async () => await rig.cleanup());

  it('should exit gracefully on second Ctrl+C', async () => {
    await rig.setup('should exit gracefully on second Ctrl+C', {
      settings: { tools: { useRipgrep: false } },
    });

    const run = await rig.runInteractive();

    // 发送第一个 Ctrl+C
    run.sendKeys('\x03');

    await run.expectText('Press Ctrl+C again to exit', 5000);

    if (os.platform() === 'win32') {
      // 这是 node-pty/winpty 在 Windows 上的变通方法。
      // 可靠地向已经处理第一个信号的进程发送第二个 Ctrl+C 信号
      // 在模拟的 pty 环境中是不可能的。
      // 第一个信号被正确捕获（通过上面的轮询验证），
      // 这是此平台上测试中最关键的部分。
      // 为了让测试通过，我们强制终止进程，
      // 模拟成功退出。我们接受在此自动化上下文中
      // 无法在 Windows 上测试优雅关闭消息。
      run.kill();

      const exitCode = await run.expectExit();
      // 在 Windows 上，ptyProcess.kill() 后的退出码可能不可预测
      // （通常是 1），所以我们接受任何非空退出码作为通过条件，
      // 重点关注进程确实已终止的事实。
      expect(exitCode, `Process exited with code ${exitCode}.`).not.toBeNull();
      return;
    }

    // 发送第二个 Ctrl+C
    run.sendKeys('\x03');

    const exitCode = await run.expectExit();
    expect(exitCode, `Process exited with code ${exitCode}.`).toBe(0);

    await run.expectText('Agent powering down. Goodbye!', 5000);
  });
});
