/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { vi } from 'vitest';

/**
 * A fake 实现 of PersistentState for 测试.
 * It keeps 状态 in memory and provides spies for 获取 and 集合.
 */
export class FakePersistentState {
  private data: Record<string, unknown> = {};

  get = vi.fn().mockImplementation((key: string) => this.data[key]);

  set = vi.fn().mockImplementation((key: string, value: unknown) => {
    this.data[key] = value;
  });

  /**
   * Helper to 重置 the fake 状态 between 测试.
   */
  reset() {
    this.data = {};
    this.get.mockClear();
    this.set.mockClear();
  }

  /**
   * Helper to 清晰 模拟 调用 history without wiping 数据.
   */
  mockClear() {
    this.get.mockClear();
    this.set.mockClear();
  }

  /**
   * Helper to 集合 initial 数据 for the fake.
   */
  setData(data: Record<string, unknown>) {
    this.data = { ...data };
  }
}
