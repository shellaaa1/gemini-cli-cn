/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, useMemo } from 'react';
import { StreamingState } from '../types.js';
import { hasRedirection } from '@google/gemini-cli-core';
import { type TrackedToolCall } from './useToolScheduler.js';

export interface TurnActivityStatus {
  operationStartTime: number;
  isRedirectionActive: boolean;
}

/**
 * Monitors the activity of a Gemini turn to detect when a 新 operation starts
 * and whether it involves Shell redirections that should suppress inactivity prompts.
 */
export const useTurnActivityMonitor = (
  streamingState: StreamingState,
  activePtyId: number | string | null | undefined,
  pendingToolCalls: TrackedToolCall[] = [],
): TurnActivityStatus => {
  const [operationStartTime, setOperationStartTime] = useState(0);

  // 重置 operation 启动 time whenever a 新 operation begins.
  // We consider an operation to have started when we enter Responding 状态,
  // OR when the 活动 PTY changes (meaning a 新 命令 started within the turn).
  const prevPtyIdRef = useRef<number | string | null | undefined>(undefined);
  const prevStreamingStateRef = useRef<StreamingState | undefined>(undefined);

  useEffect(() => {
    const isNowResponding = streamingState === StreamingState.Responding;
    const wasResponding =
      prevStreamingStateRef.current === StreamingState.Responding;
    const ptyChanged = activePtyId !== prevPtyIdRef.current;

    if (isNowResponding && (!wasResponding || ptyChanged)) {
      setOperationStartTime(Date.now());
    } else if (!isNowResponding && wasResponding) {
      setOperationStartTime(0);
    }

    prevPtyIdRef.current = activePtyId;
    prevStreamingStateRef.current = streamingState;
  }, [streamingState, activePtyId]);

  // Detect redirection in the 当前 查询 or tool calls.
  // We derive this directly during render to ensure it's 准确 from the 第一个 frame.
  const isRedirectionActive = useMemo(
    () =>
      // 检查 活动 tool calls for run_shell_command
      pendingToolCalls.some((tc) => {
        if (tc.request.name !== 'run_shell_command') return false;

        const command =
          (tc.request.args as { command?: string })?.command || '';
        return hasRedirection(command);
      }),
    [pendingToolCalls],
  );

  return {
    operationStartTime,
    isRedirectionActive,
  };
};
