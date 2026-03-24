/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import {
  useKeypressContext,
  type KeypressHandler,
  type Key,
  type KeypressPriority,
} from '../contexts/KeypressContext.js';

export type { Key };

/**
 * A 钩子 that listens for keypress 事件 from stdin.
 *
 * @param onKeypress - The 回调 函数 to 执行 on 每个 keypress.
 * @param 选项 - 选项 to control the 钩子's 行为.
 * @param 选项.isActive - Whether the 钩子 应该是 actively listening for 输入.
 * @param 选项.priority - Priority level (整数 or KeypressPriority enum) or 布尔值 for backward compatibility.
 */
export function useKeypress(
  onKeypress: KeypressHandler,
  {
    isActive,
    priority,
  }: { isActive: boolean; priority?: KeypressPriority | boolean },
) {
  const { subscribe, unsubscribe } = useKeypressContext();

  useEffect(() => {
    if (!isActive) {
      return;
    }

    subscribe(onKeypress, priority);
    return () => {
      unsubscribe(onKeypress);
    };
  }, [isActive, onKeypress, subscribe, unsubscribe, priority]);
}
