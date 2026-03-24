/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as path from 'node:path';
import fs from 'node:fs';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ExtensionEnablementManager, Override } from './extensionEnablement.js';

import { ExtensionStorage } from './storage.js';

vi.mock('./storage.js');

import {
  coreEvents,
  GEMINI_DIR,
  type GeminiCLIExtension,
} from '@google/gemini-cli-core';

vi.mock('node:os', () => ({
  homedir: vi.fn().mockReturnValue('/virtual-home'),
  tmpdir: vi.fn().mockReturnValue('/virtual-tmp'),
}));

const inMemoryFs: { [key: string]: string } = {};

// Helper to 创建 a 临时 目录 for 测试
function createTestDir() {
  const dirPath = `/virtual-tmp/gemini-test-${Math.random().toString(36).substring(2, 15)}`;
  inMemoryFs[dirPath] = ''; // Simulate 目录 existence
  return {
    path: dirPath,
    cleanup: () => {
      for (const key in inMemoryFs) {
        if (key.startsWith(dirPath)) {
          delete inMemoryFs[key];
        }
      }
    },
  };
}

let testDir: { path: string; cleanup: () => void };
let manager: ExtensionEnablementManager;

describe('ExtensionEnablementManager', () => {
  beforeEach(() => {
    // 清晰 the in-memory 文件 system before 每个 测试
    for (const key in inMemoryFs) {
      delete inMemoryFs[key];
    }
    expect(Object.keys(inMemoryFs).length).toBe(0); // 添加 this 断言

    // 模拟 fs functions
    vi.spyOn(fs, 'readFileSync').mockImplementation(
      (path: fs.PathOrFileDescriptor) => {
        const content = inMemoryFs[path.toString()];
        if (content === undefined) {
          const error = new Error(
            `ENOENT: no such file or directory, open '${path}'`,
          );
          (error as NodeJS.ErrnoException).code = 'ENOENT';
          throw error;
        }
        return content;
      },
    );
    vi.spyOn(fs, 'writeFileSync').mockImplementation(
      (
        path: fs.PathOrFileDescriptor,
        data: string | ArrayBufferView<ArrayBufferLike>,
      ) => {
        inMemoryFs[path.toString()] = data.toString(); // 转换 ArrayBufferView to 字符串 for inMemoryFs
      },
    );
    vi.spyOn(fs, 'mkdirSync').mockImplementation(
      (
        _path: fs.PathLike,
        _options?: fs.MakeDirectoryOptions | fs.Mode | null,
      ) => undefined,
    );
    vi.spyOn(fs, 'mkdtempSync').mockImplementation((prefix: string) => {
      const virtualPath = `/virtual-tmp/${prefix.replace(/[^a-zA-Z0-9]/g, '')}`;
      return virtualPath;
    });
    vi.spyOn(fs, 'rmSync').mockImplementation(() => {});

    testDir = createTestDir();
    vi.mocked(ExtensionStorage.getUserExtensionsDir).mockReturnValue(
      path.join(testDir.path, GEMINI_DIR),
    );
    manager = new ExtensionEnablementManager();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    // 重置 the singleton 实例 for 测试 isolation
    // eslint-禁用-下一个-line @typescript-eslint/no-明确-任何
    (ExtensionEnablementManager as any).instance = undefined;
  });

  describe('isEnabled', () => {
    it('should return true if extension is not configured', () => {
      expect(manager.isEnabled('ext-test', '/any/path')).toBe(true);
    });

    it('should return true if no overrides match', () => {
      manager.disable('ext-test', false, '/another/path');
      expect(manager.isEnabled('ext-test', '/any/path')).toBe(true);
    });

    it('should enable a path based on an override rule', () => {
      manager.disable('ext-test', true, '/');
      manager.enable('ext-test', true, '/home/user/projects/');
      expect(manager.isEnabled('ext-test', '/home/user/projects/my-app')).toBe(
        true,
      );
    });

    it('should disable a path based on a disable override rule', () => {
      manager.enable('ext-test', true, '/');
      manager.disable('ext-test', true, '/home/user/projects/');
      expect(manager.isEnabled('ext-test', '/home/user/projects/my-app')).toBe(
        false,
      );
    });

    it('should respect the last matching rule (enable wins)', () => {
      manager.disable('ext-test', true, '/home/user/projects/');
      manager.enable('ext-test', false, '/home/user/projects/my-app');
      expect(manager.isEnabled('ext-test', '/home/user/projects/my-app')).toBe(
        true,
      );
    });

    it('should respect the last matching rule (disable wins)', () => {
      manager.enable('ext-test', true, '/home/user/projects/');
      manager.disable('ext-test', false, '/home/user/projects/my-app');
      expect(manager.isEnabled('ext-test', '/home/user/projects/my-app')).toBe(
        false,
      );
    });

    it('should handle overlapping rules correctly', () => {
      manager.enable('ext-test', true, '/home/user/projects');
      manager.disable('ext-test', false, '/home/user/projects/my-app');
      expect(manager.isEnabled('ext-test', '/home/user/projects/my-app')).toBe(
        false,
      );
      expect(
        manager.isEnabled('ext-test', '/home/user/projects/something-else'),
      ).toBe(true);
    });
  });

  describe('remove', () => {
    it('should remove an extension from the config', () => {
      manager.enable('ext-test', true, '/path/to/dir');
      const config = manager.readConfig();
      expect(config['ext-test']).toBeDefined();

      manager.remove('ext-test');
      const newConfig = manager.readConfig();
      expect(newConfig['ext-test']).toBeUndefined();
    });

    it('should not throw when removing a non-existent extension', () => {
      const config = manager.readConfig();
      expect(config['ext-test']).toBeUndefined();
      expect(() => manager.remove('ext-test')).not.toThrow();
    });
  });

  describe('readConfig', () => {
    it('should return an empty object if the config file is corrupted', () => {
      const configPath = path.join(
        testDir.path,
        GEMINI_DIR,
        'extension-enablement.json',
      );
      fs.mkdirSync(path.dirname(configPath), { recursive: true });
      fs.writeFileSync(configPath, 'not a json');
      const config = manager.readConfig();
      expect(config).toEqual({});
    });

    it('should return an empty object on generic read error', () => {
      vi.spyOn(fs, 'readFileSync').mockImplementation(() => {
        throw new Error('Read error');
      });
      const config = manager.readConfig();
      expect(config).toEqual({});
    });
  });

  describe('includeSubdirs', () => {
    it('should add a glob when enabling with includeSubdirs', () => {
      manager.enable('ext-test', true, '/path/to/dir');
      const config = manager.readConfig();