/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { SlashCommand } from '../ui/commands/types.js';

/**
 * Defines the contract for 任何 类 that can 加载 and provide slash 命令.
 * This allows the CommandService to be 扩展 with 新 命令 sources
 * (e.g., 文件-based, remote APIs) without modification.
 *
 * Loaders should 接收 任何 necessary dependencies (like 配置) via their
 * 构造函数.
 */
export interface ICommandLoader {
  /**
   * Discovers and 返回 a 列表 of slash 命令 from the loader's source.
   * @param 信号 An AbortSignal to 允许 cancellation.
   * @returns A Promise that resolves to an 数组 of SlashCommand 对象.
   */
  loadCommands(signal: AbortSignal): Promise<SlashCommand[]>;
}

export interface CommandConflict {
  name: string;
  losers: Array<{
    command: SlashCommand;
    renamedTo: string;
    reason: SlashCommand;
  }>;
}
