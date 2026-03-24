/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback, useRef } from 'react';
import { cpLen } from '../utils/textUtils.js';

interface UseInputHistoryProps {
  userMessages: readonly string[];
  onSubmit: (value: string) => void;
  isActive: boolean;
  currentQuery: string; // Renamed from 查询 to avoid confusion
  currentCursorOffset: number;
  onChange: (value: string, cursorPosition?: 'start' | 'end' | number) => void;
}

export interface UseInputHistoryReturn {
  handleSubmit: (value: string) => void;
  navigateUp: () => boolean;
  navigateDown: () => boolean;
}

export function useInputHistory({
  userMessages,
  onSubmit,
  isActive,
  currentQuery,
  currentCursorOffset,
  onChange,
}: UseInputHistoryProps): UseInputHistoryReturn {
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  // previousHistoryIndexRef tracks the 索引 we 占用 *immediately before* the 当前 historyIndex.
  // This allows us to detect when we are "returning" to a level we just 左侧.
  const previousHistoryIndexRef = useRef<number | undefined>(undefined);

  // Cache stores 文本 and cursor offset for 每个 history 索引 level.
  // Level -1 is the 当前 unsubmitted prompt.
  const historyCacheRef = useRef<
    Record<number, { text: string; offset: number }>
  >({});

  const resetHistoryNav = useCallback(() => {
    setHistoryIndex(-1);
    previousHistoryIndexRef.current = undefined;
    historyCacheRef.current = {};
  }, []);

  const handleSubmit = useCallback(
    (value: string) => {
      const trimmedValue = value.trim();
      if (trimmedValue) {
        onSubmit(trimmedValue); // 父级 处理 clearing the 查询
      }
      resetHistoryNav();
    },
    [onSubmit, resetHistoryNav],
  );

  const navigateTo = useCallback(
    (nextIndex: number, defaultCursor: 'start' | 'end') => {
      const prevIndexBeforeMove = historyIndex;

      // 1. 保存 当前 状态 to cache before moving
      historyCacheRef.current[prevIndexBeforeMove] = {
        text: currentQuery,
        offset: currentCursorOffset,
      };

      // 2. 更新 索引
      setHistoryIndex(nextIndex);

      // 3. Restore 下一个 状态
      const saved = historyCacheRef.current[nextIndex];

      // We robustly restore the cursor 位置 IF:
      // 1. We are returning to the compose prompt (-1)
      // 2. OR we are returning to the level we 占用 *just before* the 当前 one.
      // AND in 两者 cases, the cursor was not at the very 第一个 or 最后一个 character.
      const isReturningToPrevious =
        nextIndex === -1 || nextIndex === previousHistoryIndexRef.current;

      if (
        isReturningToPrevious &&
        saved &&
        saved.offset > 0 &&
        saved.offset < cpLen(saved.text)
      ) {
        onChange(saved.text, saved.offset);
      } else if (nextIndex === -1) {
        onChange(saved ? saved.text : '', defaultCursor);
      } else {
        // For 常规 history browsing, use 默认 cursor 位置.
        if (saved) {
          onChange(saved.text, defaultCursor);
        } else {
          const newValue = userMessages[userMessages.length - 1 - nextIndex];
          onChange(newValue, defaultCursor);
        }
      }

      // 记录 the level we just came from for the 下一个 navigation
      previousHistoryIndexRef.current = prevIndexBeforeMove;
    },
    [historyIndex, currentQuery, currentCursorOffset, userMessages, onChange],
  );

  const navigateUp = useCallback(() => {
    if (!isActive) return false;
    if (userMessages.length === 0) return false;

    if (historyIndex < userMessages.length - 1) {
      navigateTo(historyIndex + 1, 'start');
      return true;
    }
    return false;
  }, [historyIndex, userMessages, isActive, navigateTo]);

  const navigateDown = useCallback(() => {
    if (!isActive) return false;
    if (historyIndex === -1) return false; // Not currently navigating history

    navigateTo(historyIndex - 1, 'end');
    return true;
  }, [historyIndex, isActive, navigateTo]);

  return {
    handleSubmit,
    navigateUp,
    navigateDown,
  };
}
