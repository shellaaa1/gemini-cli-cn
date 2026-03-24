#!/usr/bin/env -S node --no-warnings=DEP0040

/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { main } from './src/gemini.js';
import { FatalError, writeToStderr } from '@google/gemini-cli-core';
import { runExitCleanup } from './src/utils/cleanup.js';

// --- 全局入口点 ---

// 抑制 node-pty 在 Windows 上已知的竞态条件错误
// 问题跟踪: https://github.com/microsoft/node-pty/issues/827
process.on('uncaughtException', (error) => {
  if (
    process.platform === 'win32' &&
    error instanceof Error &&
    error.message === 'Cannot resize a pty that has already exited'
  ) {
    // 此错误发生在 Windows 上，当调整刚刚退出的 pty 大小时。
    // 这是 node-pty 中的竞态条件，我们无法阻止，因此将其静默。
    return;
  }

  // 对于其他错误，我们依赖默认行为，但由于我们附加了监听器，
  // 必须手动复制它。
  if (error instanceof Error) {
    writeToStderr(error.stack + '\n');
  } else {
    writeToStderr(String(error) + '\n');
  }
  process.exit(1);
});

main().catch(async (error) => {
  // 设置超时，如果清理挂起则强制退出
  const cleanupTimeout = setTimeout(() => {
    writeToStderr('清理超时，强制退出...\n');
    process.exit(1);
  }, 5000);

  try {
    await runExitCleanup();
  } catch (cleanupError) {
    writeToStderr(
      `最终清理期间出错: ${cleanupError instanceof Error ? cleanupError.message : String(cleanupError)}\n`,
    );
  } finally {
    clearTimeout(cleanupTimeout);
  }

  if (error instanceof FatalError) {
    let errorMessage = error.message;
    if (!process.env['NO_COLOR']) {
      errorMessage = `\x1b[31m${errorMessage}\x1b[0m`;
    }
    writeToStderr(errorMessage + '\n');
    process.exit(error.exitCode);
  }

  writeToStderr('发生了意外的严重错误:');
  if (error instanceof Error) {
    writeToStderr(error.stack + '\n');
  } else {
    writeToStderr(String(error) + '\n');
  }
  process.exit(1);
});