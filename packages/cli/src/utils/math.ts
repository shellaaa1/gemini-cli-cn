/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Linearly interpolates between two 值.
 *
 * @param 启动 The 启动 值.
 * @param end The end 值.
 * @param t The interpolation amount (typically between 0 and 1).
 */
export const lerp = (start: number, end: number, t: number): number =>
  start + (end - start) * t;
