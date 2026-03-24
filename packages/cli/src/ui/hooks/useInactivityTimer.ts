/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';

/**
 * 返回 真 after a specified 延迟 of inactivity.
 * Inactivity is defined as 'trigger' not changing for 'delayMs' milliseconds.
 *
 * @param isActive Whether the timer 应该是 运行中.
 * @param trigger 任何 值 that, when changed, 重置 the inactivity timer.
 * @param delayMs The 延迟 in milliseconds before considering the 状态 非活动.
 */
export const useInactivityTimer = (
  isActive: boolean,
  trigger: unknown,
  delayMs: number = 5000,
): boolean => {
  const [isInactive, setIsInactive] = useState(false);

  useEffect(() => {
    if (!isActive) {
      setIsInactive(false);
      return;
    }

    setIsInactive(false);
    const timer = setTimeout(() => {
      setIsInactive(true);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [isActive, trigger, delayMs]);

  return isInactive;
};
