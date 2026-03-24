/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo } from 'react';
import { useUIState } from '../contexts/UIStateContext.js';
import {
  getConfirmingToolState,
  type ConfirmingToolState,
} from '../utils/confirmingTool.js';

export type { ConfirmingToolState } from '../utils/confirmingTool.js';

/**
 * Selects the "头部" of the confirmation queue.
 * 返回 the 第一个 tool in the 待处理 状态 that requires confirmation.
 */
export function useConfirmingTool(): ConfirmingToolState | null {
  // We use pendingHistoryItems to ensure we capture tools from 两者
  // Gemini 响应 and Slash 命令.
  const { pendingHistoryItems } = useUIState();

  return useMemo(
    () => getConfirmingToolState(pendingHistoryItems),
    [pendingHistoryItems],
  );
}
