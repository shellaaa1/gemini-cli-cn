/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { useRef, useEffect, useCallback } from 'react';

/**
 * A 钩子 to manage batched scroll 状态 更新.
 * It allows multiple scroll operations within the 相同 tick to accumulate
 * by keeping track of a '待处理' 状态 that 重置 after render.
 */
export function useBatchedScroll(currentScrollTop: number) {
  const pendingScrollTopRef = useRef<number | null>(null);
  // We use a ref for currentScrollTop to 允许 getScrollTop to be 稳定
  // and not depend on the currentScrollTop 值 directly in its 依赖 数组.
  const currentScrollTopRef = useRef(currentScrollTop);

  useEffect(() => {
    currentScrollTopRef.current = currentScrollTop;
    pendingScrollTopRef.current = null;
  });

  const getScrollTop = useCallback(
    () => pendingScrollTopRef.current ?? currentScrollTopRef.current,
    [],
  );

  const setPendingScrollTop = useCallback((newScrollTop: number) => {
    pendingScrollTopRef.current = newScrollTop;
  }, []);

  return { getScrollTop, setPendingScrollTop };
}
