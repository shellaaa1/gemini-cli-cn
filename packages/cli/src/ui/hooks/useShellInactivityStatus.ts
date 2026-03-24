/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { useInactivityTimer } from './useInactivityTimer.js';
import { useTurnActivityMonitor } from './useTurnActivityMonitor.js';
import {
  SHELL_FOCUS_HINT_DELAY_MS,
  SHELL_ACTION_REQUIRED_TITLE_DELAY_MS,
  SHELL_SILENT_WORKING_TITLE_DELAY_MS,
} from '../constants.js';
import type { StreamingState } from '../types.js';
import { type TrackedToolCall } from './useToolScheduler.js';

interface ShellInactivityStatusProps {
  activePtyId: number | string | null | undefined;
  lastOutputTime: number;
  streamingState: StreamingState;
  pendingToolCalls: TrackedToolCall[];
  embeddedShellFocused: boolean;
  isInteractiveShellEnabled: boolean;
}

export type InactivityStatus = 'none' | 'action_required' | 'silent_working';

export interface ShellInactivityStatus {
  shouldShowFocusHint: boolean;
  inactivityStatus: InactivityStatus;
}

/**
 * Consolidated 钩子 to manage 所有 Shell-related inactivity states.
 * Centralizes the timing heuristics and redirection suppression logic.
 */
export const useShellInactivityStatus = ({
  activePtyId,
  lastOutputTime,
  streamingState,
  pendingToolCalls,
  embeddedShellFocused,
  isInteractiveShellEnabled,
}: ShellInactivityStatusProps): ShellInactivityStatus => {
  const { operationStartTime, isRedirectionActive } = useTurnActivityMonitor(
    streamingState,
    activePtyId,
    pendingToolCalls,
  );

  const isAwaitingFocus =
    !!activePtyId && !embeddedShellFocused && isInteractiveShellEnabled;

  // Derive whether 输出 was produced by comparing the 最后一个 输出 time to when the operation started.
  const hasProducedOutput = lastOutputTime > operationStartTime;

  // 1. Focus Hint (The "press tab to focus" 消息 in the 加载中 indicator)
  // Logic: 5s if 输出 已被 produced, 20s if silent. Suppressed if redirected.
  const shouldShowFocusHint = useInactivityTimer(
    isAwaitingFocus && !isRedirectionActive,
    lastOutputTime,
    hasProducedOutput
      ? SHELL_FOCUS_HINT_DELAY_MS
      : SHELL_FOCUS_HINT_DELAY_MS * 4,
  );

  // 2. 动作 必需 状态 (The ✋ icon in the 终端 window 标题)
  // Logic: Only if 输出 已被 produced (likely a prompt).
  // Triggered after 30s of silence, but SUPPRESSED if redirection is 活动.
  const shouldShowActionRequiredTitle = useInactivityTimer(
    isAwaitingFocus && !isRedirectionActive && hasProducedOutput,
    lastOutputTime,
    SHELL_ACTION_REQUIRED_TITLE_DELAY_MS,
  );

  // 3. Silent Working 状态 (The ⏲ icon in the 终端 window 标题)
  // Logic: If redirected OR if no 输出 已被 produced yet (e.g. sleep 600).
  // Triggered after 2 mins for redirected, or 60s for non-redirected silent 命令.
  const shouldShowSilentWorkingTitle = useInactivityTimer(
    isAwaitingFocus && (isRedirectionActive || !hasProducedOutput),
    lastOutputTime,
    isRedirectionActive
      ? SHELL_SILENT_WORKING_TITLE_DELAY_MS
      : SHELL_ACTION_REQUIRED_TITLE_DELAY_MS * 2,
  );

  let inactivityStatus: InactivityStatus = 'none';
  if (shouldShowActionRequiredTitle) {
    inactivityStatus = 'action_required';
  } else if (shouldShowSilentWorkingTitle) {
    inactivityStatus = 'silent_working';
  }

  return {
    shouldShowFocusHint,
    inactivityStatus,
  };
};
