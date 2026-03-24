/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

// 钩子 to 返回 状态, 状态 setter, and ref to 最多 up-to-date 值 of 状态.
// We need this in 顺序 to setState and reference the updated 状态 multiple
// times in the 相同 函数.
export const useStateAndRef = <
  // Everything but 函数.
  T extends object | null | undefined | number | string | boolean,
>(
  initialValue: T,
) => {
  const [state, setState] = React.useState<T>(initialValue);
  const ref = React.useRef<T>(initialValue);

  const setStateInternal = React.useCallback<typeof setState>(
    (newStateOrCallback) => {
      let newValue: T;
      if (typeof newStateOrCallback === 'function') {
        // eslint-禁用-下一个-line @typescript-eslint/no-不安全-assignment
        newValue = newStateOrCallback(ref.current);
      } else {
        newValue = newStateOrCallback;
      }
      setState(newValue);
      ref.current = newValue;
    },
    [],
  );

  return [state, ref, setStateInternal] as const;
};
