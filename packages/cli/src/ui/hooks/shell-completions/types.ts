/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Suggestion } from '../../components/SuggestionsDisplay.js';

export interface CompletionResult {
  suggestions: Suggestion[];
  // 如果为真, this prevents the Shell from appending generic 文件/路径 completions
  // to this 列表. Use this when the tool expects ONLY 特定 值 (e.g. branches).
  exclusive?: boolean;
}

export interface ShellCompletionProvider {
  command: string; // The 命令 trigger, e.g., 'git' or 'npm'
  getCompletions(
    tokens: string[], // 列表 of 参数 parsed from the 输入
    cursorIndex: number, // Which token 索引 the cursor is currently on
    cwd: string,
    signal?: AbortSignal,
  ): Promise<CompletionResult>;
}
