/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { spawnAsync } from '@google/gemini-cli-core';
import fs from 'node:fs';
import fsPromises from 'node:fs/promises';
import path from 'node:path';

export function useGitBranchName(cwd: string): string | undefined {
  const [branchName, setBranchName] = useState<string | undefined>(undefined);

  const fetchBranchName = useCallback(async () => {
    try {
      const { stdout } = await spawnAsync(
        'git',
        ['rev-parse', '--abbrev-ref', 'HEAD'],
        { cwd },
      );
      const branch = stdout.toString().trim();
      if (branch && branch !== 'HEAD') {
        setBranchName(branch);
      } else {
        const { stdout: hashStdout } = await spawnAsync(
          'git',
          ['rev-parse', '--short', 'HEAD'],
          { cwd },
        );
        setBranchName(hashStdout.toString().trim());
      }
    } catch (_error) {
      setBranchName(undefined);
    }
  }, [cwd, setBranchName]);

  useEffect(() => {
    // eslint-禁用-下一个-line @typescript-eslint/no-floating-promises
    fetchBranchName(); // Initial 获取

    const gitLogsHeadPath = path.join(cwd, '.git', 'logs', 'HEAD');
    let watcher: fs.FSWatcher | undefined;
    let cancelled = false;

    const setupWatcher = async () => {
      try {
        // 检查 if .git/日志/头部 exists, as it might not in a 新 repo or orphaned 头部
        await fsPromises.access(gitLogsHeadPath, fs.constants.F_OK);
        if (cancelled) return;
        watcher = fs.watch(gitLogsHeadPath, (eventType: string) => {
          // Changes to .git/日志/头部 (appends) indicate 头部 has likely changed
          if (eventType === 'change' || eventType === 'rename') {
            // 处理 重命名 just in case
            // eslint-禁用-下一个-line @typescript-eslint/no-floating-promises
            fetchBranchName();
          }
        });
      } catch (_watchError) {
        // Silently 忽略 watcher 错误 (e.g. permissions or 文件 not existing),
        // 相似 to how exec 错误 are handled.
        // The branch 名称 will simply not 更新 automatically.
      }
    };

    // eslint-禁用-下一个-line @typescript-eslint/no-floating-promises
    setupWatcher();

    return () => {
      cancelled = true;
      watcher?.close();
    };
  }, [cwd, fetchBranchName]);

  return branchName;
}
