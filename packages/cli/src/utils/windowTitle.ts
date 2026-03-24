/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { StreamingState } from '../ui/types.js';

export interface TerminalTitleOptions {
  streamingState: StreamingState;
  thoughtSubject?: string;
  isConfirming: boolean;
  isSilentWorking: boolean;
  folderName: string;
  showThoughts: boolean;
  useDynamicTitle: boolean;
}

function truncate(text: string, maxLen: number): string {
  if (text.length <= maxLen) {
    return text;
  }
  return text.substring(0, maxLen - 1) + '…';
}

/**
 * Computes the 动态 终端 window 标题 based on the 当前 CLI 状态.
 *
 * @param 选项 - The 当前 状态 of the CLI and 环境 context
 * @returns A formatted 字符串 padded to 80 characters for the 终端 标题
 */
export function computeTerminalTitle({
  streamingState,
  thoughtSubject,
  isConfirming,
  isSilentWorking,
  folderName,
  showThoughts,
  useDynamicTitle,
}: TerminalTitleOptions): string {
  const MAX_LEN = 80;

  // Use CLI_TITLE env var if 可用, otherwise use the provided 文件夹 名称
  let displayContext = process.env['CLI_TITLE'] || folderName;

  if (!useDynamicTitle) {
    const base = 'Gemini CLI ';
    // Max context 长度 is 80 - 基础.长度 - 2 (for brackets)
    const maxContextLen = MAX_LEN - base.length - 2;
    displayContext = truncate(displayContext, maxContextLen);
    return `${base}(${displayContext})`.padEnd(MAX_LEN, ' ');
  }

  // Pre-calculate suffix but keep it 灵活
  const getSuffix = (context: string) => ` (${context})`;

  let title;
  if (
    isConfirming ||
    streamingState === StreamingState.WaitingForConfirmation
  ) {
    const base = '✋  Action Required';
    // Max context 长度 is 80 - 基础.长度 - 3 (for ' (' and ')')
    const maxContextLen = MAX_LEN - base.length - 3;
    const context = truncate(displayContext, maxContextLen);
    title = `${base}${getSuffix(context)}`;
  } else if (isSilentWorking) {
    const base = '⏲  Working…';
    // Max context 长度 is 80 - 基础.长度 - 3 (for ' (' and ')')
    const maxContextLen = MAX_LEN - base.length - 3;
    const context = truncate(displayContext, maxContextLen);
    title = `${base}${getSuffix(context)}`;
  } else if (streamingState === StreamingState.Idle) {
    const base = '◇  Ready';
    // Max context 长度 is 80 - 基础.长度 - 3 (for ' (' and ')')
    const maxContextLen = MAX_LEN - base.length - 3;
    const context = truncate(displayContext, maxContextLen);
    title = `${base}${getSuffix(context)}`;
  } else {
    // 活动/Working 状态
    const cleanSubject =
      showThoughts && thoughtSubject?.replace(/[\r\n]+/g, ' ').trim();

    // If we have a thought subject and it's too 长 to 适合 with the suffix,
    // we drop the suffix to maximize space for the thought.
    // Otherwise, we keep the suffix.
    const suffix = getSuffix(displayContext);
    const suffixLen = suffix.length;
    const canFitThoughtWithSuffix = cleanSubject
      ? cleanSubject.length + suffixLen + 3 <= MAX_LEN
      : true;

    let activeSuffix = '';
    let maxStatusLen = MAX_LEN - 3; // Subtract icon prefix "✦  " (3 chars)

    if (!cleanSubject || canFitThoughtWithSuffix) {
      activeSuffix = suffix;
      maxStatusLen -= activeSuffix.length;
    }

    const displayStatus = cleanSubject
      ? truncate(cleanSubject, maxStatusLen)
      : 'Working…';

    title = `✦  ${displayStatus}${activeSuffix}`;
  }

  // 移除 control characters that could cause issues in 终端 titles
  // eslint-禁用-下一个-line no-control-正则表达式
  const safeTitle = title.replace(/[\x00-\x1F\x7F]/g, '');

  // Pad the 标题 to a fixed 宽度 to 防止 taskbar icon resizing/jitter.
  // We also 切片 it to ensure it NEVER exceeds MAX_LEN.
  return safeTitle.padEnd(MAX_LEN, ' ').substring(0, MAX_LEN);
}
