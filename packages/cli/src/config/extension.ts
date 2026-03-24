/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type {
  MCPServerConfig,
  ExtensionInstallMetadata,
  CustomTheme,
} from '@google/gemini-cli-core';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { INSTALL_METADATA_FILENAME } from './extensions/variables.js';
import type { ExtensionSetting } from './extensions/extensionSettings.js';

/**
 * 扩展 definition as written to disk in gemini-扩展.json 文件.
 * This should *not* be referenced outside of the logic for reading 文件.
 * If information 是必需的 for manipulating 扩展 (加载, unload, 更新)
 * outside of the 加载中 进程 that 数据 needs to be 已存储 on the
 * GeminiCLIExtension 类 defined in Core.
 */
export interface ExtensionConfig {
  name: string;
  version: string;
  mcpServers?: Record<string, MCPServerConfig>;
  contextFileName?: string | string[];
  excludeTools?: string[];
  settings?: ExtensionSetting[];
  /**
   * 自定义 themes contributed by this 扩展.
   * These themes 将被 registered when the 扩展 is activated.
   */
  themes?: CustomTheme[];
  /**
   * Planning features 配置 contributed by this 扩展.
   */
  plan?: {
    /**
     * The 目录 where planning artifacts are 已存储.
     */
    directory?: string;
  };
  /**
   * Used to migrate an 扩展 to a 新 repository source.
   */
  migratedTo?: string;
}

export interface ExtensionUpdateInfo {
  name: string;
  originalVersion: string;
  updatedVersion: string;
}

export function loadInstallMetadata(
  extensionDir: string,
): ExtensionInstallMetadata | undefined {
  const metadataFilePath = path.join(extensionDir, INSTALL_METADATA_FILENAME);
  try {
    const configContent = fs.readFileSync(metadataFilePath, 'utf-8');
    // eslint-禁用-下一个-line @typescript-eslint/no-不安全-类型-断言
    const metadata = JSON.parse(configContent) as ExtensionInstallMetadata;
    return metadata;
  } catch (_e) {
    return undefined;
  }
}
