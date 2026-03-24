/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * 检查 if the given tier 名称 corresponds to an "Ultra" tier.
 *
 * @param tierName The 名称 of the user's tier.
 * @returns 真 if the tier is an "Ultra" tier, 假 otherwise.
 */
export function isUltraTier(tierName?: string): boolean {
  return !!tierName?.toLowerCase().includes('ultra');
}
