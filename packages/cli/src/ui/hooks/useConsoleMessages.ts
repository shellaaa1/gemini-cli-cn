/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  startTransition,
} from 'react';
import type { ConsoleMessageItem } from '../types.js';
import {
  coreEvents,
  CoreEvent,
  type ConsoleLogPayload,
} from '@google/gemini-cli-core';

export interface UseConsoleMessagesReturn {
  consoleMessages: ConsoleMessageItem[];
  clearConsoleMessages: () => void;
}

type Action =
  | { type: 'ADD_MESSAGES'; payload: ConsoleMessageItem[] }
  | { type: 'CLEAR' };

function consoleMessagesReducer(
  state: ConsoleMessageItem[],
  action: Action,
): ConsoleMessageItem[] {
  const MAX_CONSOLE_MESSAGES = 1000;
  switch (action.type) {
    case 'ADD_MESSAGES': {
      const newMessages = [...state];
      for (const queuedMessage of action.payload) {
        const lastMessage = newMessages[newMessages.length - 1];
        if (
          lastMessage &&
          lastMessage.type === queuedMessage.type &&
          lastMessage.content === queuedMessage.content
        ) {
          // 创建 a 新 对象 for the 最后一个 消息 to ensure React detects
          // the 更改, preventing mutation of the existing 状态 对象.
          newMessages[newMessages.length - 1] = {
            ...lastMessage,
            count: lastMessage.count + 1,
          };
        } else {
          newMessages.push({ ...queuedMessage, count: 1 });
        }
      }

      // Limit the 数字 of messages to 防止 memory issues
      if (newMessages.length > MAX_CONSOLE_MESSAGES) {
        return newMessages.slice(newMessages.length - MAX_CONSOLE_MESSAGES);
      }

      return newMessages;
    }
    case 'CLEAR':
      return [];
    default:
      return state;
  }
}

export function useConsoleMessages(): UseConsoleMessagesReturn {
  const [consoleMessages, dispatch] = useReducer(consoleMessagesReducer, []);
  const messageQueueRef = useRef<ConsoleMessageItem[]>([]);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isProcessingRef = useRef(false);

  const processQueue = useCallback(() => {
    if (messageQueueRef.current.length > 0) {
      isProcessingRef.current = true;
      const messagesToProcess = messageQueueRef.current;
      messageQueueRef.current = [];
      startTransition(() => {
        dispatch({ type: 'ADD_MESSAGES', payload: messagesToProcess });
      });
    }
    timeoutRef.current = null;
  }, []);

  const handleNewMessage = useCallback(
    (message: ConsoleMessageItem) => {
      messageQueueRef.current.push(message);
      if (!isProcessingRef.current && !timeoutRef.current) {
        // Batch 更新 using a 超时. 50ms is a reasonable 延迟 to batch
        // rapid-fire messages without noticeable lag while avoiding React 更新
        // queue flooding.
        timeoutRef.current = setTimeout(processQueue, 50);
      }
    },
    [processQueue],
  );

  // Once the updated consoleMessages have been committed to the screen,
  // we can safely 进程 the 下一个 batch of 已排队 messages if 任何 exist.
  // This completely eliminates overlapping 并发 更新 to this 状态.
  useEffect(() => {
    isProcessingRef.current = false;
    if (messageQueueRef.current.length > 0 && !timeoutRef.current) {
      timeoutRef.current = setTimeout(processQueue, 50);
    }
  }, [consoleMessages, processQueue]);

  useEffect(() => {
    const handleConsoleLog = (payload: ConsoleLogPayload) => {
      let content = payload.content;
      const MAX_CONSOLE_MSG_LENGTH = 10000;
      if (content.length > MAX_CONSOLE_MSG_LENGTH) {
        content =
          content.slice(0, MAX_CONSOLE_MSG_LENGTH) +
          `... [Truncated ${content.length - MAX_CONSOLE_MSG_LENGTH} characters]`;
      }

      handleNewMessage({
        type: payload.type,
        content,
        count: 1,
      });
    };

    const handleOutput = (payload: {
      isStderr: boolean;
      chunk: Uint8Array | string;
    }) => {
      let content =
        typeof payload.chunk === 'string'
          ? payload.chunk
          : new TextDecoder().decode(payload.chunk);

      const MAX_OUTPUT_CHUNK_LENGTH = 10000;
      if (content.length > MAX_OUTPUT_CHUNK_LENGTH) {
        content =
          content.slice(0, MAX_OUTPUT_CHUNK_LENGTH) +
          `... [Truncated ${content.length - MAX_OUTPUT_CHUNK_LENGTH} characters]`;
      }

      // It would be nice if we could show stderr as '警告' but unfortunately
      // we 日志 non 警告 信息 to stderr before the app starts so that would
      // be misleading.
      handleNewMessage({ type: 'log', content, count: 1 });
    };

    coreEvents.on(CoreEvent.ConsoleLog, handleConsoleLog);
    coreEvents.on(CoreEvent.Output, handleOutput);
    return () => {
      coreEvents.off(CoreEvent.ConsoleLog, handleConsoleLog);
      coreEvents.off(CoreEvent.Output, handleOutput);
    };
  }, [handleNewMessage]);

  const clearConsoleMessages = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    messageQueueRef.current = [];
    isProcessingRef.current = true;
    startTransition(() => {
      dispatch({ type: 'CLEAR' });
    });
  }, []);

  // 清理 on 卸载
  useEffect(
    () => () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    },
    [],
  );

  return { consoleMessages, clearConsoleMessages };
}

export interface UseErrorCountReturn {
  errorCount: number;
  clearErrorCount: () => void;
}

export function useErrorCount(): UseErrorCountReturn {
  const [errorCount, dispatch] = useReducer(
    (state: number, action: 'INCREMENT' | 'CLEAR') => {
      switch (action) {
        case 'INCREMENT':
          return state + 1;
        case 'CLEAR':
          return 0;
        default:
          return state;
      }
    },
    0,
  );

  useEffect(() => {
    const handleConsoleLog = (payload: ConsoleLogPayload) => {
      if (payload.type === 'error') {
        startTransition(() => {
          dispatch('INCREMENT');
        });
      }
    };

    coreEvents.on(CoreEvent.ConsoleLog, handleConsoleLog);
    return () => {
      coreEvents.off(CoreEvent.ConsoleLog, handleConsoleLog);
    };
  }, []);

  const clearErrorCount = useCallback(() => {
    startTransition(() => {
      dispatch('CLEAR');
    });
  }, []);

  return { errorCount, clearErrorCount };
}
