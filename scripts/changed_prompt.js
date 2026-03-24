/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
import { execSync } from 'node:child_process';

const EVALS_FILE_PREFIXES = [
  'packages/core/src/prompts/',
  'packages/core/src/tools/',
  'evals/',
];

function main() {
  const targetBranch = process.env.GITHUB_BASE_REF || 'main';
  try {
    const remoteUrl = process.env.GITHUB_REPOSITORY
      ? `https://github.com/${process.env.GITHUB_REPOSITORY}.git`
      : 'origin';

    // 从远程获取目标分支。
    execSync(`git fetch ${remoteUrl} ${targetBranch}`, {
      stdio: 'ignore',
    });

    // 使用三点语法获取变更的文件，这可以正确处理合并提交
    const changedFiles = execSync(`git diff --name-only FETCH_HEAD...HEAD`, {
      encoding: 'utf-8',
    })
      .split('\n')
      .filter(Boolean);

    const shouldRun = changedFiles.some((file) =>
      EVALS_FILE_PREFIXES.some((prefix) => file.startsWith(prefix)),
    );

    console.log(shouldRun ? 'true' : 'false');
  } catch (error) {
    // 如果任何操作失败（例如没有 git 历史），为了安全起见运行 evals
    console.warn(
      'Warning: Failed to determine if evals should run. Defaulting to true.',
    );
    console.error(error);
    console.log('true');
  }
}

main();
