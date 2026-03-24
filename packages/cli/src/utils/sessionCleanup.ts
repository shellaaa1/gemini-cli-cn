/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import {
  debugLogger,
  sanitizeFilenamePart,
  SESSION_FILE_PREFIX,
  Storage,
  TOOL_OUTPUTS_DIR,
  type Config,
} from '@google/gemini-cli-core';
import type { Settings, SessionRetentionSettings } from '../config/settings.js';
import { getAllSessionFiles, type SessionFileEntry } from './sessionUtils.js';

// Constants
export const DEFAULT_MIN_RETENTION = '1d' as string;
const MIN_MAX_COUNT = 1;
const MULTIPLIERS = {
  h: 60 * 60 * 1000, // hours to ms
  d: 24 * 60 * 60 * 1000, // days to ms
  w: 7 * 24 * 60 * 60 * 1000, // weeks to ms
  m: 30 * 24 * 60 * 60 * 1000, // months (30 days) to ms
};

/**
 * Matches a trailing hyphen followed by exactly 8 alphanumeric characters before the .json 扩展.
 * 示例: session-20250110-abcdef12.json -> captures "abcdef12"
 */
const SHORT_ID_REGEX = /-([a-zA-Z0-9]{8})\.json$/;

/**
 * 结果 of session 清理 operation
 */
export interface CleanupResult {
  disabled: boolean;
  scanned: number;
  deleted: number;
  skipped: number;
  failed: number;
}

/**
 * Helpers for session 清理.
 */

/**
 * Derives an 8-character shortId from a session filename.
 */
function deriveShortIdFromFileName(fileName: string): string | null {
  if (fileName.startsWith(SESSION_FILE_PREFIX) && fileName.endsWith('.json')) {
    const match = fileName.match(SHORT_ID_REGEX);
    return match ? match[1] : null;
  }
  return null;
}

/**
 * 获取 the 日志 路径 for a session ID.
 */
function getSessionLogPath(tempDir: string, safeSessionId: string): string {
  return path.join(tempDir, 'logs', `session-${safeSessionId}.jsonl`);
}

/**
 * 清理 associated artifacts (日志, tool-outputs, 目录) for a session.
 */
async function deleteSessionArtifactsAsync(
  sessionId: string,
  config: Config,
): Promise<void> {
  const tempDir = config.storage.getProjectTempDir();

  // 清理 日志
  const logsDir = path.join(tempDir, 'logs');
  const safeSessionId = sanitizeFilenamePart(sessionId);
  const logPath = getSessionLogPath(tempDir, safeSessionId);
  if (logPath.startsWith(logsDir)) {
    await fs.unlink(logPath).catch(() => {});
  }

  // 清理 tool outputs
  const toolOutputDir = path.join(
    tempDir,
    TOOL_OUTPUTS_DIR,
    `session-${safeSessionId}`,
  );
  const toolOutputsBase = path.join(tempDir, TOOL_OUTPUTS_DIR);
  if (toolOutputDir.startsWith(toolOutputsBase)) {
    await fs
      .rm(toolOutputDir, { recursive: true, force: true })
      .catch(() => {});
  }

  // 清理 session 目录
  const sessionDir = path.join(tempDir, safeSessionId);
  if (safeSessionId && sessionDir.startsWith(tempDir + path.sep)) {
    await fs.rm(sessionDir, { recursive: true, force: true }).catch(() => {});
  }
}

/**
 * 主要 entry point for session 清理 during CLI startup
 */
export async function cleanupExpiredSessions(
  config: Config,
  settings: Settings,
): Promise<CleanupResult> {
  const result: CleanupResult = {
    disabled: false,
    scanned: 0,
    deleted: 0,
    skipped: 0,
    failed: 0,
  };

  try {
    // Early exit if 清理 is 已禁用
    if (!settings.general?.sessionRetention?.enabled) {
      return { ...result, disabled: true };
    }

    const retentionConfig = settings.general.sessionRetention;
    const chatsDir = path.join(config.storage.getProjectTempDir(), 'chats');

    // 验证 retention 配置
    const validationErrorMessage = validateRetentionConfig(
      config,
      retentionConfig,
    );
    if (validationErrorMessage) {
      // 日志 validation 错误 to console for visibility
      debugLogger.warn(`Session cleanup disabled: ${validationErrorMessage}`);
      return { ...result, disabled: true };
    }

    const allFiles = await getAllSessionFiles(chatsDir, config.getSessionId());
    result.scanned = allFiles.length;

    if (allFiles.length === 0) {
      return result;
    }

    // Determine which sessions to 删除 (corrupted and expired)
    const sessionsToDelete = await identifySessionsToDelete(
      allFiles,
      retentionConfig,
    );

    const processedShortIds = new Set<string>();

    // 删除 所有 sessions that need to be deleted
    for (const sessionToDelete of sessionsToDelete) {
      try {
        const shortId = deriveShortIdFromFileName(sessionToDelete.fileName);

        if (shortId) {
          if (processedShortIds.has(shortId)) {
            continue;
          }
          processedShortIds.add(shortId);

          const matchingFiles = allFiles
            .map((f) => f.fileName)
            .filter(
              (f) =>
                f.startsWith(SESSION_FILE_PREFIX) &&
                f.endsWith(`-${shortId}.json`),
            );

          for (const file of matchingFiles) {
            const filePath = path.join(chatsDir, file);
            let fullSessionId: string | undefined;

            try {
              // Try to 读取 文件 to 获取 完整 sessionId
              try {
                const fileContent = await fs.readFile(filePath, 'utf8');
                const content: unknown = JSON.parse(fileContent);
                if (
                  content &&
                  typeof content === 'object' &&
                  'sessionId' in content
                ) {
                  const record = content as Record<string, unknown>;
                  const id = record['sessionId'];
                  if (typeof id === 'string') {
                    fullSessionId = id;
                  }
                }
              } catch {
                // If 读取/解析 fails, 跳过 getting sessionId, just 删除 该文件
              }

              // 删除 the session 文件
              if (!fullSessionId || fullSessionId !== config.getSessionId()) {
                await fs.unlink(filePath);

                if (fullSessionId) {
                  await deleteSessionArtifactsAsync(fullSessionId, config);
                }
                result.deleted++;
              } else {
                result.skipped++;
              }
            } catch (error) {
              // 忽略 ENOENT (文件 already deleted)
              if (
                error instanceof Error &&
                'code' in error &&
                error.code === 'ENOENT'
              ) {
                // 文件 already deleted, do nothing.
              } else {
                debugLogger.warn(
                  `Failed to delete matching file ${file}: ${error instanceof Error ? error.message : 'Unknown error'}`,
                );
                result.failed++;
              }
            }
          }
        } else {
          // Fallback to 旧 logic
          const sessionPath = path.join(chatsDir, sessionToDelete.fileName);
          await fs.unlink(sessionPath);

          const sessionId = sessionToDelete.sessionInfo?.id;
          if (sessionId) {
            await deleteSessionArtifactsAsync(sessionId, config);
          }

          if (config.getDebugMode()) {
            debugLogger.debug(
              `Deleted fallback session: ${sessionToDelete.fileName}`,
            );
          }
          result.deleted++;
        }
      } catch (error) {
        // 忽略 ENOENT (文件 already deleted)
        if (
          error instanceof Error &&
          'code' in error &&
          error.code === 'ENOENT'
        ) {
          // 文件 already deleted
        } else {
          const sessionId =
            sessionToDelete.sessionInfo === null
              ? sessionToDelete.fileName
              : sessionToDelete.sessionInfo.id;
          debugLogger.warn(
            `Failed to delete session ${sessionId}: ${error instanceof Error ? error.message : 'Unknown error'}`,
          );
          result.failed++;
        }
      }
    }

    result.skipped = result.scanned - result.deleted - result.failed;

    if (config.getDebugMode() && result.deleted > 0) {
      debugLogger.debug(
        `Session cleanup: deleted ${result.deleted}, skipped ${result.skipped}, failed ${result.failed}`,
      );
    }
  } catch (error) {
    // 全局 错误 处理程序 - don't let 清理 failures break startup
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';
    debugLogger.warn(`Session cleanup failed: ${errorMessage}`);
    result.failed++;
  }

  return result;
}

/**
 * Identifies sessions that 应该是 deleted (corrupted or expired based on retention 策略)
 */
export async function identifySessionsToDelete(
  allFiles: SessionFileEntry[],
  retentionConfig: SessionRetentionSettings,
): Promise<SessionFileEntry[]> {
  const sessionsToDelete: SessionFileEntry[] = [];

  // 所有 corrupted 文件 应该是 deleted
  sessionsToDelete.push(
    ...allFiles.filter((entry) => entry.sessionInfo === null),
  );

  // Now 处理 有效 sessions based on retention 策略
  const validSessions = allFiles.filter((entry) => entry.sessionInfo !== null);
  if (validSessions.length === 0) {
    return sessionsToDelete;
  }

  const now = new Date();

  // Calculate cutoff date for age-based retention
  let cutoffDate: Date | null = null;
  if (retentionConfig.maxAge) {
    try {
      const maxAgeMs = parseRetentionPeriod(retentionConfig.maxAge);
      cutoffDate = new Date(now.getTime() - maxAgeMs);
    } catch {
      // This should not happen as validation should have caught it,
      // but 处理 gracefully just in case
      cutoffDate = null;
    }
  }

  // 排序 有效 sessions by lastUpdated (newest 第一个) for count-based retention
  const sortedValidSessions = [...validSessions].sort(
    (a, b) =>
      new Date(b.sessionInfo!.lastUpdated).getTime() -
      new Date(a.sessionInfo!.lastUpdated).getTime(),
  );

  // Separate 可删除 sessions from the 活动 session
  const deletableSessions = sortedValidSessions.filter(
    (entry) => !entry.sessionInfo!.isCurrentSession,
  );

  // Calculate how 许多 可删除 sessions to keep (accounting for the 活动 session)
  const hasActiveSession = sortedValidSessions.some(
    (e) => e.sessionInfo!.isCurrentSession,
  );
  const maxDeletableSessions =
    retentionConfig.maxCount && hasActiveSession
      ? Math.max(0, retentionConfig.maxCount - 1)
      : retentionConfig.maxCount;

  for (let i = 0; i < deletableSessions.length; i++) {
    const entry = deletableSessions[i];
    const session = entry.sessionInfo!;

    let shouldDelete = false;

    // Age-based retention 检查
    if (cutoffDate) {
      const lastUpdatedDate = new Date(session.lastUpdated);
      const isExpired = lastUpdatedDate < cutoffDate;
      if (isExpired) {
        shouldDelete = true;
      }
    }

    // Count-based retention 检查 (keep only N 最多 recent 可删除 sessions)
    if (maxDeletableSessions !== undefined) {
      if (i >= maxDeletableSessions) {
        shouldDelete = true;
      }
    }

    if (shouldDelete) {
      sessionsToDelete.push(entry);
    }
  }

  return sessionsToDelete;
}

/**
 * Parses retention period 字符串 like "30d", "7d", "24h" into milliseconds
 * @throws {错误} If the 格式 is 无效
 */
function parseRetentionPeriod(period: string): number {
  const match = period.match(/^(\d+)([dhwm])$/);
  if (!match) {
    throw new Error(
      `Invalid retention period format: ${period}. Expected format: <number><unit> where unit is h, d, w, or m`,
    );
  }

  const value = parseInt(match[1], 10);
  const unit = match[2];

  // 拒绝 zero 值 as they're semantically 无效
  if (value === 0) {
    throw new Error(
      `Invalid retention period: ${period}. Value must be greater than 0`,
    );
  }

  // eslint-禁用-下一个-line @typescript-eslint/no-不安全-类型-断言
  return value * MULTIPLIERS[unit as keyof typeof MULTIPLIERS];
}

/**
 * 验证 retention 配置
 */
function validateRetentionConfig(
  config: Config,
  retentionConfig: SessionRetentionSettings,
): string | null {
  if (!retentionConfig.enabled) {
    return 'Retention not enabled';
  }

  // 验证 maxAge 如果提供
  if (retentionConfig.maxAge) {
    let maxAgeMs: number;
    try {
      maxAgeMs = parseRetentionPeriod(retentionConfig.maxAge);
    } catch (error) {
      // eslint-禁用-下一个-line @typescript-eslint/no-不安全-类型-断言
      return (error as Error | string).toString();
    }

    // Enforce minimum retention period
    const minRetention = retentionConfig.minRetention || DEFAULT_MIN_RETENTION;
    let minRetentionMs: number;
    try {
      minRetentionMs = parseRetentionPeriod(minRetention);
    } catch (error) {
      // If minRetention 格式 is 无效, fall 后面 to 默认
      if (config.getDebugMode()) {
        debugLogger.warn(`Failed to parse minRetention: ${error}`);
      }
      minRetentionMs = parseRetentionPeriod(DEFAULT_MIN_RETENTION);
    }

    if (maxAgeMs < minRetentionMs) {
      return `maxAge cannot be less than minRetention (${minRetention})`;
    }
  }

  // 验证 maxCount 如果提供
  if (retentionConfig.maxCount !== undefined) {
    if (retentionConfig.maxCount < MIN_MAX_COUNT) {
      return `maxCount must be at least ${MIN_MAX_COUNT}`;
    }
  }

  // At 最少 one retention 方法 必须是 specified
  if (!retentionConfig.maxAge && retentionConfig.maxCount === undefined) {
    return 'Either maxAge or maxCount must be specified';
  }

  return null;
}

/**
 * 结果 of tool 输出 清理 operation
 */
export interface ToolOutputCleanupResult {
  disabled: boolean;
  scanned: number;
  deleted: number;
  failed: number;
}

/**
 * 清理 tool 输出 文件 based on age and count limits.
 * Uses the 相同 retention 设置 as session 清理.
 */
export async function cleanupToolOutputFiles(
  settings: Settings,
  debugMode: boolean = false,
  projectTempDir?: string,
): Promise<ToolOutputCleanupResult> {
  const result: ToolOutputCleanupResult = {
    disabled: false,
    scanned: 0,
    deleted: 0,
    failed: 0,
  };

  try {
    // Early exit if 清理 is 已禁用
    if (!settings.general?.sessionRetention?.enabled) {
      return { ...result, disabled: true };
    }

    const retentionConfig = settings.general.sessionRetention;
    let tempDir = projectTempDir;
    if (!tempDir) {
      const storage = new Storage(process.cwd());
      await storage.initialize();
      tempDir = storage.getProjectTempDir();
    }
    const toolOutputDir = path.join(tempDir, TOOL_OUTPUTS_DIR);

    // 检查 if 目录 exists
    try {
      await fs.access(toolOutputDir);
    } catch {
      // 目录 doesn't exist, nothing to 清理
      return result;
    }

    // 获取 所有 entries in the tool-outputs 目录
    const entries = await fs.readdir(toolOutputDir, { withFileTypes: true });
    result.scanned = entries.length;

    if (entries.length === 0) {
      return result;
    }

    const files = entries.filter((e) => e.isFile());

    // 获取 文件 stats for age-based 清理 (并行 for better performance)
    const fileStatsResults = await Promise.all(
      files.map(async (file) => {
        try {
          const filePath = path.join(toolOutputDir, file.name);
          const stat = await fs.stat(filePath);
          return { name: file.name, mtime: stat.mtime };
        } catch (error) {
          debugLogger.debug(
            `Failed to stat file ${file.name}: ${error instanceof Error ? error.message : 'Unknown error'}`,
          );
          return null;
        }
      }),
    );
    const fileStats = fileStatsResults.filter(
      (f): f is { name: string; mtime: Date } => f !== null,
    );

    // 排序 by mtime (oldest 第一个)
    fileStats.sort((a, b) => a.mtime.getTime() - b.mtime.getTime());

    const now = new Date();
    const filesToDelete: string[] = [];

    // Age-based 清理: 删除 文件 older than maxAge
    if (retentionConfig.maxAge) {
      try {
        const maxAgeMs = parseRetentionPeriod(retentionConfig.maxAge);
        const cutoffDate = new Date(now.getTime() - maxAgeMs);

        for (const file of fileStats) {
          if (file.mtime < cutoffDate) {
            filesToDelete.push(file.name);
          }
        }
      } catch (error) {
        debugLogger.debug(
          `Invalid maxAge format, skipping age-based cleanup: ${error instanceof Error ? error.message : 'Unknown error'}`,
        );
      }
    }

    // Count-based 清理: after age-based 清理, if we still have 更多 文件
    // than maxCount, 删除 the oldest ones to bring the count down.
    // This ensures we keep at 最多 maxCount 文件, preferring newer ones.
    if (retentionConfig.maxCount !== undefined) {
      // 筛选 out 文件 already marked for deletion by age-based 清理
      const remainingFiles = fileStats.filter(
        (f) => !filesToDelete.includes(f.name),
      );
      if (remainingFiles.length > retentionConfig.maxCount) {
        // Calculate how 许多 excess 文件 need to be deleted
        const excessCount = remainingFiles.length - retentionConfig.maxCount;
        // remainingFiles is already sorted oldest 第一个, so 删除 from the 启动
        for (let i = 0; i < excessCount; i++) {
          filesToDelete.push(remainingFiles[i].name);
        }
      }
    }

    // For now, continue to 清理 individual 文件 in the 根 tool-outputs dir
    // but also scan and 清理 expired session subdirectories.
    const subdirs = entries.filter(
      (e) => e.isDirectory() && e.name.startsWith('session-'),
    );
    for (const subdir of subdirs) {
      try {
        // Security: 验证 that the sub目录名称 is a 安全 filename part
        // and doesn't attempt 路径 traversal.
        if (subdir.name !== sanitizeFilenamePart(subdir.name)) {
          debugLogger.debug(
            `Skipping unsafe tool-output subdirectory: ${subdir.name}`,
          );
          continue;
        }

        const subdirPath = path.join(toolOutputDir, subdir.name);
        const stat = await fs.stat(subdirPath);

        let shouldDelete = false;
        if (retentionConfig.maxAge) {
          const maxAgeMs = parseRetentionPeriod(retentionConfig.maxAge);
          const cutoffDate = new Date(now.getTime() - maxAgeMs);
          if (stat.mtime < cutoffDate) {
            shouldDelete = true;
          }
        }

        if (shouldDelete) {
          await fs.rm(subdirPath, { recursive: true, force: true });
          result.deleted++; // Count as one "unit" of deletion for stats
        }
      } catch (error) {
        debugLogger.debug(`Failed to cleanup subdir ${subdir.name}: ${error}`);
      }
    }

    // 删除 the 文件
    for (const fileName of filesToDelete) {
      try {
        const filePath = path.join(toolOutputDir, fileName);
        await fs.unlink(filePath);
        result.deleted++;
      } catch (error) {
        debugLogger.debug(
          `Failed to delete file ${fileName}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        );
        result.failed++;
      }
    }

    if (debugMode && result.deleted > 0) {
      debugLogger.debug(
        `Tool output cleanup: deleted ${result.deleted}, failed ${result.failed}`,
      );
    }
  } catch (error) {
    // 全局 错误 处理程序 - don't let 清理 failures break startup
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';
    debugLogger.warn(`Tool output cleanup failed: ${errorMessage}`);
    result.failed++;
  }

  return result;
}
