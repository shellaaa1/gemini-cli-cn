/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import {
  useMouseContext,
  type MouseHandler,
  type MouseEvent,
} from '../contexts/MouseContext.js';

export type { MouseEvent };

/**
 * A 钩子 that listens for mouse 事件 from stdin.
 *
 * @param onMouseEvent - The 回调 函数 to 执行 on 每个 mouse 事件.
 * @param 选项 - 选项 to control the 钩子's 行为.
 * @param 选项.isActive - Whether the 钩子 应该是 actively listening for 输入.
 */
export function useMouse(
  onMouseEvent: MouseHandler,
  { isActive }: { isActive: boolean },
) {
  const { subscribe, unsubscribe } = useMouseContext();

  useEffect(() => {
    if (!isActive) {
      return;
    }

    subscribe(onMouseEvent);
    return () => {
      unsubscribe(onMouseEvent);
    };
  }, [isActive, onMouseEvent, subscribe, unsubscribe]);
}
