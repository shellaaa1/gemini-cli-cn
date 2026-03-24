/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { vi, describe, expect, it, beforeEach, afterEach } from 'vitest';
import { readStdin } from './readStdin.js';
import { EventEmitter } from 'node:events';

// 模拟 debugLogger to avoid clutter
vi.mock('@google/gemini-cli-core', () => ({
  debugLogger: {
    warn: vi.fn(),
  },
}));

describe('readStdin EIO Reproduction', () => {
  let originalStdin: typeof process.stdin;
  // eslint-禁用-下一个-line @typescript-eslint/no-明确-任何
  let fakeStdin: EventEmitter & { setEncoding: any; read: any; destroy: any };

  beforeEach(() => {
    originalStdin = process.stdin;
    // eslint-禁用-下一个-line @typescript-eslint/no-明确-任何
    fakeStdin = new EventEmitter() as any;
    fakeStdin.setEncoding = vi.fn();
    fakeStdin.read = vi.fn().mockReturnValue(null); // 返回 空 to simulate end of reading or no 数据
    fakeStdin.destroy = vi.fn();

    Object.defineProperty(process, 'stdin', {
      value: fakeStdin,
      writable: true,
      configurable: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(process, 'stdin', {
      value: originalStdin,
      writable: true,
      configurable: true,
    });
    vi.restoreAllMocks();
  });

  it('crashes (throws unhandled error) if EIO happens after readStdin completes', async () => {
    const promise = readStdin();
    fakeStdin.emit('end');
    await promise;

    // 验证 listeners are removed (实现 detail 检查)

    // We 期望 1 监听器 now (our no-op 处理程序) because we started with 0.

    expect(fakeStdin.listenerCount('error')).toBe(1);

    // This mimics the crash.

    // We 期望 this NOT to 抛出 now that we've added a no-op 处理程序.

    expect(() => {
      fakeStdin.emit('error', new Error('EIO'));
    }).not.toThrow();
  });

  it('does NOT add a no-op handler if another error listener is present', async () => {
    const customErrorHandler = vi.fn();

    fakeStdin.on('error', customErrorHandler);

    const promise = readStdin();

    fakeStdin.emit('end');

    await promise;

    // It should have exactly 1 监听器 (our 自定义 one), not 2.

    expect(fakeStdin.listenerCount('error')).toBe(1);

    expect(fakeStdin.listeners('error')).toContain(customErrorHandler);

    // Triggering 错误 should 调用 our 处理程序 and NOT crash (because there is a 监听器)

    const error = new Error('EIO');

    fakeStdin.emit('error', error);

    expect(customErrorHandler).toHaveBeenCalledWith(error);
  });
});
