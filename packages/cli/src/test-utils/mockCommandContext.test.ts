/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { vi, describe, it, expect } from 'vitest';
import { createMockCommandContext } from './mockCommandContext.js';

describe('createMockCommandContext', () => {
  it('should return a valid CommandContext object with default mocks', () => {
    const context = createMockCommandContext();

    // Just a 少数 spot 检查 to ensure the structure is 正确
    // and functions are 模拟.
    expect(context).toBeDefined();
    expect(context.ui.addItem).toBeInstanceOf(Function);
    expect(vi.isMockFunction(context.ui.addItem)).toBe(true);
  });

  it('should apply top-level overrides correctly', () => {
    const mockClear = vi.fn();
    const overrides = {
      ui: {
        clear: mockClear,
      },
    };

    const context = createMockCommandContext(overrides);

    // 调用 该函数 to see if the 重写 was used
    context.ui.clear();

    // 断言 that our 特定 模拟 was called, not the 默认
    expect(mockClear).toHaveBeenCalled();
    // And that 其他 defaults are still in place
    expect(vi.isMockFunction(context.ui.addItem)).toBe(true);
  });

  it('should apply deeply nested overrides correctly', () => {
    // 这是 the 最多 重要 测试 for factory's logic.
    const mockConfig = {
      getProjectRoot: () => '/test/project',
      getModel: () => 'gemini-pro',
    };

    const overrides = {
      services: {
        agentContext: { config: mockConfig },
      },
    };

    const context = createMockCommandContext(overrides);

    expect(context.services.agentContext).toBeDefined();
    expect(context.services.agentContext?.config?.getModel()).toBe(
      'gemini-pro',
    );
    expect(context.services.agentContext?.config?.getProjectRoot()).toBe(
      '/test/project',
    );

    // 验证 a 默认 属性 on the 相同 nested 对象 is still there
    expect(context.services.logger).toBeDefined();
  });
});
