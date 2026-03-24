/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const lockfilePath = join(root, 'package-lock.json');

function readJsonFile(filePath) {
  try {
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(fileContent);
  } catch (error) {
    console.error(`Error reading or parsing ${filePath}:`, error);
    return null;
  }
}

console.log('Checking lockfile...');

const lockfile = readJsonFile(lockfilePath);
if (lockfile === null) {
  process.exit(1);
}
const packages = lockfile.packages || {};
const invalidPackages = [];

for (const [location, details] of Object.entries(packages)) {
  // 1. 跳过根包本身。
  if (location === '') {
    continue;
  }

  // 2. 跳过本地工作区包。
  // 它们可以通过两种方式识别：
  // a) 作为 node_modules 内的符号链接。
  // b) 作为源包定义，其路径不在 node_modules 中。
  if (details.link === true || !location.includes('node_modules')) {
    continue;
  }

  // 3. 任何剩余的包应该是第三方依赖。
  // 1) 同时具有 "resolved" 和 "integrity" 字段的注册表包是有效的。
  if (details.resolved && details.integrity) {
    continue;
  }
  // 2) Git 和文件依赖只需要 "resolved" 字段。
  const isGitOrFileDep =
    details.resolved?.startsWith('git') ||
    details.resolved?.startsWith('file:');
  if (isGitOrFileDep) {
    continue;
  }

  // 将左侧依赖标记为无效。
  invalidPackages.push(location);
}

if (invalidPackages.length > 0) {
  console.error(
    '\nError: The following dependencies in package-lock.json are missing the "resolved" or "integrity" field:',
  );
  invalidPackages.forEach((pkg) => console.error(`- ${pkg}`));
  process.exitCode = 1;
} else {
  console.log('Lockfile check passed.');
}

// 检查任何工作区 node_modules 中都没有解析 gaxios v7+。
// gaxios v7.x 有一个 bug，Array.toString() 会用逗号连接流块，
// 在 TCP 块边界处破坏错误响应 JSON。
// 参见：https://github.com/google-gemini/gemini-cli/pull/21884
const gaxiosViolations = [];
for (const [location, details] of Object.entries(packages)) {
  if (
    location.match(/(^|\/)node_modules\/gaxios$/) &&
    !location.includes('@google/genai/node_modules') &&
    details.version &&
    parseInt(details.version.split('.')[0], 10) >= 7
  ) {
    gaxiosViolations.push(`${location} (v${details.version})`);
  }
}

if (gaxiosViolations.length > 0) {
  console.error(
    '\nError: gaxios v7+ detected in workspace node_modules. This version has a stream corruption bug.',
  );
  console.error('See: https://github.com/google-gemini/gemini-cli/pull/21884');
  gaxiosViolations.forEach((v) => console.error(`- ${v}`));
  console.error(
    '\nDo NOT upgrade @google/genai or google-auth-library until the gaxios v7 bug is fixed upstream.',
  );
  process.exitCode = 1;
}

if (!process.exitCode) {
  process.exitCode = 0;
}
