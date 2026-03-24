/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os'; // Import os module

// --- 配置 ---
const cliPackageDir = path.resolve('packages', 'cli'); // CLI 包的基础目录
const buildTimestampPath = path.join(cliPackageDir, 'dist', '.last_build'); // CLI 包内时间戳文件的路径
const sourceDirs = [path.join(cliPackageDir, 'src')]; // CLI 包内的源代码目录
const filesToWatch = [
  path.join(cliPackageDir, 'package.json'),
  path.join(cliPackageDir, 'tsconfig.json'),
]; // CLI 包内的特定文件
const buildDir = path.join(cliPackageDir, 'dist'); // CLI 包内的构建输出目录
const warningsFilePath = path.join(os.tmpdir(), 'gemini-cli-warnings.txt'); // 警告的临时文件
// ---------------------

function getMtime(filePath) {
  try {
    return fs.statSync(filePath).mtimeMs; // 使用 mtimeMs 获得更高精度
  } catch (err) {
    if (err.code === 'ENOENT') {
      return null; // 文件不存在
    }
    console.error(`Error getting stats for ${filePath}:`, err);
    process.exit(1); // 获取统计信息时出现意外错误则退出
  }
}

function findSourceFiles(dir, allFiles = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    // 简单检查以避免递归进入 node_modules 或构建目录本身
    if (
      entry.isDirectory() &&
      entry.name !== 'node_modules' &&
      fullPath !== buildDir
    ) {
      findSourceFiles(fullPath, allFiles);
    } else if (entry.isFile()) {
      allFiles.push(fullPath);
    }
  }
  return allFiles;
}

console.log('Checking build status...');

// 检查前清理旧的警告文件
try {
  if (fs.existsSync(warningsFilePath)) {
    fs.unlinkSync(warningsFilePath);
  }
} catch (err) {
  console.warn(
    `[Check Script] Warning: Could not delete previous warnings file: ${err.message}`,
  );
}

const buildMtime = getMtime(buildTimestampPath);
if (!buildMtime) {
  // 如果构建缺失，将其写入警告并 exit(0) 以便应用可以显示
  const errorMessage = `ERROR: Build timestamp file (${path.relative(process.cwd(), buildTimestampPath)}) not found. Run \`npm run build\` first.`;
  console.error(errorMessage); // 仍然在此处记录错误
  try {
    fs.writeFileSync(warningsFilePath, errorMessage);
  } catch (writeErr) {
    console.error(
      `[Check Script] Error writing missing build warning file: ${writeErr.message}`,
    );
  }
  process.exit(0); // 允许应用启动并显示错误
}

let newerSourceFileFound = false;
const warningMessages = []; // 在此处收集警告
const allSourceFiles = [];

// 从指定目录收集文件
sourceDirs.forEach((dir) => {
  const dirPath = path.resolve(dir);
  if (fs.existsSync(dirPath)) {
    findSourceFiles(dirPath, allSourceFiles);
  } else {
    console.warn(`Warning: Source directory "${dir}" not found.`);
  }
});

// 添加特定文件
filesToWatch.forEach((file) => {
  const filePath = path.resolve(file);
  if (fs.existsSync(filePath)) {
    allSourceFiles.push(filePath);
  } else {
    console.warn(`Warning: Watched file "${file}" not found.`);
  }
});

// 检查修改时间
for (const file of allSourceFiles) {
  const sourceMtime = getMtime(file);
  const relativePath = path.relative(process.cwd(), file);
  const isNewer = sourceMtime && sourceMtime > buildMtime;

  if (isNewer) {
    const warning = `Warning: Source file "${relativePath}" has been modified since the last build.`;
    console.warn(warning); // 保留控制台警告用于脚本调试
    warningMessages.push(warning);
    newerSourceFileFound = true;
    // break; // 取消注释以在找到第一个更新的文件后停止检查
  }
}

if (newerSourceFileFound) {
  const finalWarning =
    '\nRun "npm run build" to incorporate changes before starting.';
  warningMessages.push(finalWarning);
  console.warn(finalWarning);

  // 将警告写入临时文件
  try {
    fs.writeFileSync(warningsFilePath, warningMessages.join('\n'));
    // Removed debug log
  } catch (err) {
    console.error(`[Check Script] Error writing warnings file: ${err.message}`);
    // 继续执行不写入，应用不会显示警告
  }
} else {
  console.log('Build is up-to-date.');
  // 确保如果构建正常则不存在过时的警告文件
  try {
    if (fs.existsSync(warningsFilePath)) {
      fs.unlinkSync(warningsFilePath);
    }
  } catch (err) {
    console.warn(
      `[Check Script] Warning: Could not delete previous warnings file: ${err.message}`,
    );
  }
}

process.exit(0); // 始终成功退出以便应用启动
