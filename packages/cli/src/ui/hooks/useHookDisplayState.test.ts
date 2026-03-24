/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { renderHook } from '../../test-utils/render.js';
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { useHookDisplayState } from './useHookDisplayState.js';
import {
  coreEvents,
  CoreEvent,
  type HookStartPayload,
  type HookEndPayload,
} from '@google/gemini-cli-core';
import { act } from 'react';
import { WARNING_PROMPT_DURATION_MS } from '../constants.js';

describe('useHookDisplayState', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    coreEvents.removeAllListeners(CoreEvent.HookStart);
    coreEvents.removeAllListeners(CoreEvent.HookEnd);
  });

  it('should initialize with empty hooks', async () => {
    const { result } = await renderHook(() => useHookDisplayState());
    expect(result.current).toEqual([]);
  });

  it('should add a hook when HookStart event is emitted', async () => {
    const { result } = await renderHook(() => useHookDisplayState());

    const payload: HookStartPayload = {
      hookName: 'test-hook',
      eventName: 'before-agent',
      hookIndex: 1,
      totalHooks: 1,
    };

    act(() => {
      coreEvents.emitHookStart(payload);
    });

    expect(result.current).toHaveLength(1);
    expect(result.current[0]).toMatchObject({
      name: 'test-hook',
      eventName: 'before-agent',
    });
  });

  it('should remove a hook immediately if duration > minimum duration', async () => {
    const { result } = await renderHook(() => useHookDisplayState());

    const startPayload: HookStartPayload = {
      hookName: 'test-hook',
      eventName: 'before-agent',
    };

    act(() => {
      coreEvents.emitHookStart(startPayload);
    });

    // Advance time by slightly 更多 than the minimum 持续时间
    act(() => {
      vi.advanceTimersByTime(WARNING_PROMPT_DURATION_MS + 100);
    });

    const endPayload: HookEndPayload = {
      hookName: 'test-hook',
      eventName: 'before-agent',
      success: true,
    };

    act(() => {
      coreEvents.emitHookEnd(endPayload);
    });

    expect(result.current).toHaveLength(0);
  });

  it('should delay removal if duration < minimum duration', async () => {
    const { result } = await renderHook(() => useHookDisplayState());

    const startPayload: HookStartPayload = {
      hookName: 'test-hook',
      eventName: 'before-agent',
    };

    act(() => {
      coreEvents.emitHookStart(startPayload);
    });

    // Advance time by only 100ms
    act(() => {
      vi.advanceTimersByTime(100);
    });

    const endPayload: HookEndPayload = {
      hookName: 'test-hook',
      eventName: 'before-agent',
      success: true,
    };

    act(() => {
      coreEvents.emitHookEnd(endPayload);
    });

    // Should still be present
    expect(result.current).toHaveLength(1);

    // Advance remaining time + buffer
    act(() => {
      vi.advanceTimersByTime(WARNING_PROMPT_DURATION_MS - 100 + 50);
    });

    expect(result.current).toHaveLength(0);
  });

  it('should handle multiple hooks correctly', async () => {
    const { result } = await renderHook(() => useHookDisplayState());

    act(() => {
      coreEvents.emitHookStart({ hookName: 'h1', eventName: 'e1' });
    });

    act(() => {
      vi.advanceTimersByTime(500);
    });

    act(() => {
      coreEvents.emitHookStart({ hookName: 'h2', eventName: 'e1' });
    });

    expect(result.current).toHaveLength(2);

    // End h1 (总计 time 500ms -> needs remaining 延迟)
    act(() => {
      coreEvents.emitHookEnd({
        hookName: 'h1',
        eventName: 'e1',
        success: true,
      });
    });

    // h1 still there
    expect(result.current).toHaveLength(2);

    // Advance 足够 for h1 to expire.
    // h1 ran for 500ms. Needs WARNING_PROMPT_DURATION_MS 总计.
    // So advance WARNING_PROMPT_DURATION_MS - 500 + 100.
    const advanceForH1 = WARNING_PROMPT_DURATION_MS - 500 + 100;
    act(() => {
      vi.advanceTimersByTime(advanceForH1);
    });

    // h1 should disappear. h2 已被 运行中 for 500 (initial) + advanceForH1.
    expect(result.current).toHaveLength(1);
    expect(result.current[0].name).toBe('h2');

    // End h2.
    // h2 持续时间 so far: 0 (启动) -> 500 (启动 h2) -> (end h1) -> advanceForH1.
    // Actually h2 started at t=500. Current time is t=500 + advanceForH1.
    // 持续时间 = advanceForH1.
    // advanceForH1 = 3000 - 500 + 100 = 2600.
    // So h2 has 运行 for 2600ms. Needs 400ms 更多.
    act(() => {
      coreEvents.emitHookEnd({
        hookName: 'h2',
        eventName: 'e1',
        success: true,
      });
    });

    expect(result.current).toHaveLength(1);

    // Advance remaining needed for h2 + buffer
    // 3000 - 2600 = 400.
    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(result.current).toHaveLength(0);
  });

  it('should handle interleaved hooks with same name and event', async () => {
    const { result } = await renderHook(() => useHookDisplayState());
    const hook = { hookName: 'same-hook', eventName: 'same-event' };

    // Start 钩子 1 at t=0
    act(() => {
      coreEvents.emitHookStart(hook);
    });

    // Advance to t=500
    act(() => {
      vi.advanceTimersByTime(500);
    });

    // Start 钩子 2 at t=500
    act(() => {
      coreEvents.emitHookStart(hook);
    });

    expect(result.current).toHaveLength(2);
    expect(result.current[0].name).toBe('same-hook');
    expect(result.current[1].name).toBe('same-hook');

    // End 钩子 1 at t=600 (持续时间 600ms -> 延迟 needed)
    act(() => {
      vi.advanceTimersByTime(100);
      coreEvents.emitHookEnd({ ...hook, success: true });
    });

    // 两者 still 可见
    expect(result.current).toHaveLength(2);

    // Advance to make 钩子 1 expire.
    // 钩子 1 持续时间 600ms. Needs WARNING_PROMPT_DURATION_MS 总计.
    // Needs WARNING_PROMPT_DURATION_MS - 600 更多.
    const advanceForHook1 = WARNING_PROMPT_DURATION_MS - 600;
    act(() => {
      vi.advanceTimersByTime(advanceForHook1);
    });

    expect(result.current).toHaveLength(1);

    // End 钩子 2.
    // 钩子 2 started at t=500.
    // 当前 time: t = 600 (钩子 1 end) + advanceForHook1 = 600 + 3000 - 600 = 3000.
    // 钩子 2 持续时间 = 3000 - 500 = 2500ms.
    // Needs 3000 - 2500 = 500ms 更多.
    act(() => {
      vi.advanceTimersByTime(100); // just a small step before ending
      coreEvents.emitHookEnd({ ...hook, success: true });
    });

    // 钩子 2 still 可见 (待处理 removal)
    // 总计 运行 time: 2500 + 100 = 2600ms. Needs 400ms.
    expect(result.current).toHaveLength(1);

    // Advance remaining
    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(result.current).toHaveLength(0);
  });
});
