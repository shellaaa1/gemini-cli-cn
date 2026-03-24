/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { promises as fs } from 'node:fs';
import * as path from 'node:path';
import { ShellExecutionService, debugLogger } from '@google/gemini-cli-core';

const RETENTION_PERIOD_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

/**
 * 清理 background 进程 日志 文件 older than 7 days.
 * Scans ~/.gemini/tmp/background-进程/ for .日志 文件.
 *
 * @param debugMode Whether to 日志 详细 调试 information.
 */
export async function cleanupBackgroundLogs(
  debugMode: boolean = false,
): Promise<void> {
  try {
    const logDir = ShellExecutionService.getLogDir();

    // 检查 if the 目录 exists
    try {
      await fs.access(logDir);
    } catch {
      // 目录 doesn't exist, nothing to 清理
      return;
    }

    const entries = await fs.readdir(logDir, { withFileTypes: true });
    const now = Date.now();
    let deletedCount = 0;

    for (const entry of entries) {
      if (entry.isFile() && entry.name.endsWith('.log')) {
        const filePath = path.join(logDir, entry.name);
        try {
          const stats = await fs.stat(filePath);
          if (now - stats.mtime.getTime() > RETENTION_PERIOD_MS) {
            await fs.unlink(filePath);
            deletedCount++;
          }
        } catch (error) {
          if (debugMode) {
            debugLogger.debug(
              `Failed to process log file ${entry.name}:`,
              error,
            );
          }
        }
      }
    }

    if (deletedCount > 0 && debugMode) {
      debugLogger.debug(`Cleaned up ${deletedCount} expired background logs.`);
    }
  } catch (error) {
    // Best-effort 清理, don't let it crash the CLI
    if (debugMode) {
      debugLogger.warn('Background log cleanup failed:', error);
    }
  }
}
