/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

export type SkillReference = { type: 'dir'; path: string };

/**
 * 引用包含技能的目录。
 *
 * @param path 技能目录的路径
 */
export function skillDir(path: string): SkillReference {
  return { type: 'dir', path };
}
