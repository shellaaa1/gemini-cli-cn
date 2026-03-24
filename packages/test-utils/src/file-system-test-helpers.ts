/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import * as os from 'node:os';

/**
 * 定义用于测试的虚拟文件系统结构。
 * 键为文件或目录名称，值可以是：
 * - 字符串：文件的内容。
 * - `FileSystemStructure` 对象：表示一个子目录及其自身结构。
 * - 字符串或 `FileSystemStructure` 对象数组：表示一个目录，
 *   其中字符串为空文件，对象为子目录。
 *
 * @example
 * // 示例 1：简单文件和目录
 * const structure1 = {
 *   'file1.txt': 'Hello, world!',
 *   'empty-dir': [],
 *   'src': {
 *     'main.js': '// 主应用程序文件',
 *     'utils.ts': '// 工具函数',
 *   },
 * };
 *
 * @example
 * // 示例 2：嵌套目录和数组中的空文件
 * const structure2 = {
 *   'config.json': '{ "port": 3000 }',
 *   'data': [
 *     'users.csv',
 *     'products.json',
 *     {
 *       'logs': [
 *         'error.log',
 *         'access.log',
 *       ],
 *     },
 *   ],
 * };
 */
export type FileSystemStructure = {
  [name: string]:
    | string
    | FileSystemStructure
    | Array<string | FileSystemStructure>;
};

/**
 * 根据提供的 `FileSystemStructure` 递归创建文件和目录。
 * @param dir 创建结构的基础目录。
 * @param structure 定义文件和目录的 `FileSystemStructure`。
 */
async function create(dir: string, structure: FileSystemStructure) {
  for (const [name, content] of Object.entries(structure)) {
    const newPath = path.join(dir, name);
    if (typeof content === 'string') {
      await fs.writeFile(newPath, content);
    } else if (Array.isArray(content)) {
      await fs.mkdir(newPath, { recursive: true });
      for (const item of content) {
        if (typeof item === 'string') {
          await fs.writeFile(path.join(newPath, item), '');
        } else {
          await create(newPath, item);
        }
      }
    } else if (typeof content === 'object' && content !== null) {
      await fs.mkdir(newPath, { recursive: true });
      await create(newPath, content);
    }
  }
}

/**
 * 创建临时目录并使用给定的文件系统结构填充。
 * @param structure 要在临时目录中创建的 `FileSystemStructure`。
 * @returns 解析为创建的临时目录绝对路径的 Promise。
 */
export async function createTmpDir(
  structure: FileSystemStructure,
): Promise<string> {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'gemini-cli-test-'));
  await create(tmpDir, structure);
  return tmpDir;
}

/**
 * 清理（删除）临时目录及其内容。
 * @param dir 要清理的临时目录的绝对路径。
 */
export async function cleanupTmpDir(dir: string) {
  await fs.rm(dir, { recursive: true, force: true });
}
