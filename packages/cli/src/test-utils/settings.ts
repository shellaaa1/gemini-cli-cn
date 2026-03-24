/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  LoadedSettings,
  createTestMergedSettings,
  type SettingsError,
} from '../config/settings.js';

export interface MockSettingsFile {
  settings: any;
  originalSettings: any;
  path: string;
}

interface CreateMockSettingsOptions {
  system?: MockSettingsFile;
  systemDefaults?: MockSettingsFile;
  user?: MockSettingsFile;
  workspace?: MockSettingsFile;
  isTrusted?: boolean;
  errors?: SettingsError[];
  merged?: any;
  [key: string]: any;
}

/**
 * 创建 a 模拟 LoadedSettings 对象 for 测试.
 *
 * @param overrides - 部分 设置 or LoadedSettings 属性 to 重写.
 *                   If 'merged' is provided, it overrides the computed merged 设置.
 *                   任何 functions in overrides are assigned directly to the LoadedSettings 实例.
 */
export const createMockSettings = (
  overrides: CreateMockSettingsOptions = {},
): LoadedSettings => {
  const {
    system,
    systemDefaults,
    user,
    workspace,
    isTrusted,
    errors,
    merged: mergedOverride,
    ...settingsOverrides
  } = overrides;

  const loaded = new LoadedSettings(
    (system as any) || { path: '', settings: {}, originalSettings: {} },

    (systemDefaults as any) || { path: '', settings: {}, originalSettings: {} },

    (user as any) || {
      path: '',
      settings: settingsOverrides,
      originalSettings: settingsOverrides,
    },
    (workspace as any) || { path: '', settings: {}, originalSettings: {} },
    isTrusted ?? true,
    errors || [],
  );

  if (mergedOverride) {
    // @ts-期望-错误 - overriding 私有 字段 for 测试
    loaded._merged = createTestMergedSettings(mergedOverride);
  }

  // Assign 任何 函数 overrides (e.g., vi.fn() for methods)
  for (const key in overrides) {
    if (typeof overrides[key] === 'function') {
      (loaded as any)[key] = overrides[key];
    }
  }

  return loaded;
};
