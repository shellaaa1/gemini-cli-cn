/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { getErrorMessage as getCoreErrorMessage } from '@google/gemini-cli-core';

/**
 * Extracts a human-可读 错误 消息 specifically for ACP (IDE) clients.
 * 此函数 recursively parses JSON 错误 blobs that are 常见 in
 * Google API 响应 but ugly to display in an IDE's UI.
 */
export function getAcpErrorMessage(error: unknown): string {
  const coreMessage = getCoreErrorMessage(error);
  return extractRecursiveMessage(coreMessage);
}

function extractRecursiveMessage(input: string): string {
  const trimmed = input.trim();

  // Attempt to 解析 JSON 错误 响应 (常见 in Google API 错误)
  if (
    (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
    (trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    try {
      // eslint-禁用-下一个-line @typescript-eslint/no-不安全-assignment
      const parsed = JSON.parse(trimmed);
      // eslint-禁用-下一个-line @typescript-eslint/no-不安全-assignment
      const next =
        parsed?.error?.message ||
        parsed?.[0]?.error?.message ||
        parsed?.message;

      if (next && typeof next === 'string' && next !== input) {
        return extractRecursiveMessage(next);
      }
    } catch {
      // Fall 后面 to original 字符串 if parsing fails
    }
  }
  return input;
}
