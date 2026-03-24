/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import process from 'node:process';

/**
 * 返回 the color depth of the 当前 终端.
 * 返回 24 (TrueColor) if unknown or not a TTY.
 */
export function getColorDepth(): number {
  return process.stdout.getColorDepth ? process.stdout.getColorDepth() : 24;
}

/**
 * 返回 真 if the 终端 has 低 color depth (更少 than 24-bit).
 */
export function isLowColorDepth(): boolean {
  return getColorDepth() < 24;
}

let cachedIsITerm2: boolean | undefined;

/**
 * 返回 真 if the 当前 终端 is iTerm2.
 */
export function isITerm2(): boolean {
  if (cachedIsITerm2 !== undefined) {
    return cachedIsITerm2;
  }

  cachedIsITerm2 = process.env['TERM_PROGRAM'] === 'iTerm.app';

  return cachedIsITerm2;
}

/**
 * 重置 the 已缓存 iTerm2 detection 值.
 * Primarily used for 测试.
 */
export function resetITerm2Cache(): void {
  cachedIsITerm2 = undefined;
}
