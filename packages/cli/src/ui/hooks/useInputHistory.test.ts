/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { act } from 'react';
import { renderHook } from '../../test-utils/render.js';
import { useInputHistory } from './useInputHistory.js';

describe('useInputHistory', () => {
  const mockOnSubmit = vi.fn();
  const mockOnChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const userMessages = ['message 1', 'message 2', 'message 3'];

  it('should initialize with historyIndex -1 and empty originalQueryBeforeNav', async () => {
    const { result } = await renderHook(() =>
      useInputHistory({
        userMessages: [],
        onSubmit: mockOnSubmit,
        isActive: true,
        currentQuery: '',
        currentCursorOffset: 0,
        onChange: mockOnChange,
      }),
    );

    // 内部 状态 is not directly 可测试, but we can infer from 行为.
    // Attempting to navigate down should do nothing if historyIndex is -1.
    act(() => {
      result.current.navigateDown();
    });
    expect(mockOnChange).not.toHaveBeenCalled();
  });

  describe('handleSubmit', () => {
    it('should call onSubmit with trimmed value and reset history', async () => {
      const { result } = await renderHook(() =>
        useInputHistory({
          userMessages,
          onSubmit: mockOnSubmit,
          isActive: true,
          currentQuery: '  test query  ',
          currentCursorOffset: 0,
          onChange: mockOnChange,
        }),
      );

      act(() => {
        result.current.handleSubmit('  submit value  ');
      });

      expect(mockOnSubmit).toHaveBeenCalledWith('submit value');
      // 检查 if history is 重置 (e.g., by trying to navigate down)
      act(() => {
        result.current.navigateDown();
      });
      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('should not call onSubmit if value is empty after trimming', async () => {
      const { result } = await renderHook(() =>
        useInputHistory({
          userMessages,
          onSubmit: mockOnSubmit,
          isActive: true,
          currentQuery: '',
          currentCursorOffset: 0,
          onChange: mockOnChange,
        }),
      );

      act(() => {
        result.current.handleSubmit('   ');
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });
  });

  describe('navigateUp', () => {
    it('should not navigate if isActive is false', async () => {
      const { result } = await renderHook(() =>
        useInputHistory({
          userMessages,
          onSubmit: mockOnSubmit,
          isActive: false,
          currentQuery: 'current',
          currentCursorOffset: 0,
          onChange: mockOnChange,
        }),
      );
      act(() => {
        const navigated = result.current.navigateUp();
        expect(navigated).toBe(false);
      });
      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('should not navigate if userMessages is empty', async () => {
      const { result } = await renderHook(() =>
        useInputHistory({
          userMessages: [],
          onSubmit: mockOnSubmit,
          isActive: true,
          currentQuery: 'current',
          currentCursorOffset: 0,
          onChange: mockOnChange,
        }),
      );
      act(() => {
        const navigated = result.current.navigateUp();
        expect(navigated).toBe(false);
      });
      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('should call onChange with the last message when navigating up from initial state', async () => {
      const currentQuery = 'current query';
      const { result } = await renderHook(() =>
        useInputHistory({
          userMessages,
          onSubmit: mockOnSubmit,
          isActive: true,
          currentQuery,
          currentCursorOffset: 0,
          onChange: mockOnChange,
        }),
      );

      act(() => {
        result.current.navigateUp();
      });

      expect(mockOnChange).toHaveBeenCalledWith(userMessages[2], 'start'); // 最后一个 消息
    });

    it('should store currentQuery and currentCursorOffset as original state on first navigateUp', async () => {
      const currentQuery = 'original user input';
      const currentCursorOffset = 5;
      const { result } = await renderHook(() =>
        useInputHistory({
          userMessages,
          onSubmit: mockOnSubmit,
          isActive: true,
          currentQuery,
          currentCursorOffset,
          onChange: mockOnChange,
        }),
      );

      act(() => {
        result.current.navigateUp(); // historyIndex becomes 0
      });
      expect(mockOnChange).toHaveBeenCalledWith(userMessages[2], 'start');

      // Navigate down to restore original 查询 and cursor 位置
      act(() => {
        result.current.navigateDown(); // historyIndex becomes -1
      });
      expect(mockOnChange).toHaveBeenCalledWith(
        currentQuery,
        currentCursorOffset,
      );
    });

    it('should navigate through history messages on subsequent navigateUp calls', async () => {
      const { result } = await renderHook(() =>
        useInputHistory({
          userMessages,
          onSubmit: mockOnSubmit,
          isActive: true,
          currentQuery: '',
          currentCursorOffset: 0,
          onChange: mockOnChange,
        }),
      );

      act(() => {
        result.current.navigateUp(); // Navigates to '消息 3'
      });
      expect(mockOnChange).toHaveBeenCalledWith(userMessages[2], 'start');

      act(() => {
        result.current.navigateUp(); // Navigates to '消息 2'
      });
      expect(mockOnChange).toHaveBeenCalledWith(userMessages[1], 'start');

      act(() => {
        result.current.navigateUp(); // Navigates to '消息 1'
      });
      expect(mockOnChange).toHaveBeenCalledWith(userMessages[0], 'start');
    });
  });

  describe('navigateDown', () => {
    it('should not navigate if isActive is false', async () => {
      const initialProps = {
        userMessages,
        onSubmit: mockOnSubmit,
        isActive: true, // 启动 活动 to 允许 setup navigation
        currentQuery: 'current',
        currentCursorOffset: 0,
        onChange: mockOnChange,
      };
      const { result, rerender } = await renderHook(
        (props) => useInputHistory(props),
        {
          initialProps,
        },
      );

      // 第一个 navigate up to have something in history
      act(() => {
        result.current.navigateUp();
      });
      mockOnChange.mockClear(); // 清晰 calls from setup

      // 集合 isActive to 假 for the actual 测试
      rerender({ ...initialProps, isActive: false });

      act(() => {
        const navigated = result.current.navigateDown();
        expect(navigated).toBe(false);
      });
      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('should not navigate if historyIndex is -1 (not in history navigation)', async () => {
      const { result } = await renderHook(() =>
        useInputHistory({
          userMessages,
          onSubmit: mockOnSubmit,
          isActive: true,
          currentQuery: 'current',
          currentCursorOffset: 0,
          onChange: mockOnChange,
        }),
      );
      act(() => {
        const navigated = result.current.navigateDown();
        expect(navigated).toBe(false);
      });
      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('should restore cursor offset only when in middle of compose prompt', async () => {
      const originalQuery = 'my original input';
      const originalCursorOffset = 5; // 中间
      const { result } = await renderHook(() =>
        useInputHistory({
          userMessages,
          onSubmit: mockOnSubmit,
          isActive: true,
          currentQuery: originalQuery,
          currentCursorOffset: originalCursorOffset,
          onChange: mockOnChange,
        }),
      );

      act(() => {
        result.current.navigateUp();
      });
      mockOnChange.mockClear();

      act(() => {
        result.current.navigateDown();
      });
      // Should restore 中间 offset
      expect(mockOnChange).toHaveBeenCalledWith(
        originalQuery,
        originalCursorOffset,
      );
    });

    it('should NOT restore cursor offset if it was at start or end of compose prompt', async () => {
      const originalQuery = 'my original input';
      const { result, rerender } = await renderHook(
        (props) => useInputHistory(props),
        {
          initialProps: {
            userMessages,
            onSubmit: mockOnSubmit,
            isActive: true,
            currentQuery: originalQuery,
            currentCursorOffset: 0, // 启动
            onChange: mockOnChange,
          },
        },
      );

      // Case 1: 启动
      act(() => {
        result.current.navigateUp();
      });
      mockOnChange.mockClear();
      act(() => {
        result.current.navigateDown();
      });
      // Should use 'end' 默认 instead of 0
      expect(mockOnChange).toHaveBeenCalledWith(originalQuery, 'end');

      // Case 2: End
      rerender({
        userMessages,
        onSubmit: mockOnSubmit,
        isActive: true,
        currentQuery: originalQuery,
        currentCursorOffset: originalQuery.length, // End
        onChange: mockOnChange,
      });
      act(() => {
        result.current.navigateUp();
      });
      mockOnChange.mockClear();
      act(() => {
        result.current.navigateDown();
      });
      // Should use 'end' 默认
      expect(mockOnChange).toHaveBeenCalledWith(originalQuery, 'end');
    });

    it('should remember text edits but use default cursor when navigating between history items', async () => {
      const originalQuery = 'my original input';
      const originalCursorOffset = 5;
      const { result, rerender } = await renderHook(
        (props) => useInputHistory(props),
        {
          initialProps: {
            userMessages,
            onSubmit: mockOnSubmit,
            isActive: true,
            currentQuery: originalQuery,
            currentCursorOffset: originalCursorOffset,
            onChange: mockOnChange,
          },
        },
      );

      // 1. Navigate UP from compose prompt (-1 -> 0)
      act(() => {
        result.current.navigateUp();
      });
      expect(mockOnChange).toHaveBeenCalledWith(userMessages[2], 'start');
      mockOnChange.mockClear();

      // Simulate being at History[0] ('消息 3') and editing it
      const editedHistoryText = 'message 3 edited';
      const editedHistoryOffset = 5;
      rerender({
        userMessages,
        onSubmit: mockOnSubmit,
        isActive: true,
        currentQuery: editedHistoryText,
        currentCursorOffset: editedHistoryOffset,
        onChange: mockOnChange,
      });

      // 2. Navigate UP to 下一个 history 项目 (0 -> 1)
      act(() => {
        result.current.navigateUp();
      });
      expect(mockOnChange).toHaveBeenCalledWith(userMessages[1], 'start');
      mockOnChange.mockClear();

      // 3. Navigate DOWN 后面 to History[0] (1 -> 0)
      act(() => {
        result.current.navigateDown();
      });
      // Should restore edited 文本 AND the offset because we just came from History[0]
      expect(mockOnChange).toHaveBeenCalledWith(
        editedHistoryText,
        editedHistoryOffset,
      );
      mockOnChange.mockClear();

      // Simulate being at History[0] (restored) and navigating DOWN to compose prompt (0 -> -1)
      rerender({
        userMessages,
        onSubmit: mockOnSubmit,
        isActive: true,
        currentQuery: editedHistoryText,
        currentCursorOffset: editedHistoryOffset,
        onChange: mockOnChange,
      });

      // 4. Navigate DOWN to compose prompt
      act(() => {
        result.current.navigateDown();
      });
      // Level -1 should ALWAYS restore its offset if it was in the 中间
      expect(mockOnChange).toHaveBeenCalledWith(
        originalQuery,
        originalCursorOffset,
      );
    });

    it('should restore offset for history items ONLY if returning from them immediately', async () => {
      const originalQuery = 'my original input';
      const initialProps = {
        userMessages,
        onSubmit: mockOnSubmit,
        isActive: true,
        currentQuery: originalQuery,
        currentCursorOffset: 5,
        onChange: mockOnChange,
      };

      const { result, rerender } = await renderHook(
        (props) => useInputHistory(props),
        {
          initialProps,
        },
      );

      // -1 -> 0 ('消息 3')
      act(() => {
        result.current.navigateUp();
      });
      expect(mockOnChange).toHaveBeenCalledWith(userMessages[2], 'start');
      const historyOffset = 4;
      // Manually 更新 props to reflect 当前 level
      rerender({
        ...initialProps,
        currentQuery: userMessages[2],
        currentCursorOffset: historyOffset,
      });

      // 0 -> 1 ('消息 2')
      act(() => {
        result.current.navigateUp();
      });
      expect(mockOnChange).toHaveBeenCalledWith(userMessages[1], 'start');
      rerender({
        ...initialProps,
        currentQuery: userMessages[1],
        currentCursorOffset: 0,
      });

      // 1 -> 2 ('消息 1')
      act(() => {
        result.current.navigateUp();
      });
      expect(mockOnChange).toHaveBeenCalledWith(userMessages[0], 'start');
      rerender({
        ...initialProps,
        currentQuery: userMessages[0],
        currentCursorOffset: 0,
      });

      mockOnChange.mockClear();

      // 2 -> 1 ('消息 2')
      act(() => {
        result.current.navigateDown();
      });
      // 2 -> 1 is 立即 后面-and-forth.
      // But Level 1 offset was 0 (not in 中间), so use 'end' 默认.
      expect(mockOnChange).toHaveBeenCalledWith(userMessages[1], 'end');
      mockOnChange.mockClear();

      // Rerender to reflect Level 1 状态
      rerender({
        ...initialProps,
        currentQuery: userMessages[1],
        currentCursorOffset: userMessages[1].length,
      });

      // 1 -> 0 ('消息 3')
      act(() => {
        result.current.navigateDown();
      });
      // 1 -> 0 is NOT 立即 (Level 2 was the 最后一个 jump point).
      // So Level 0 SHOULD use 默认 'end' even though it has a 中间 offset 已保存.
      expect(mockOnChange).toHaveBeenCalledWith(userMessages[2], 'end');
    });
  });
});
