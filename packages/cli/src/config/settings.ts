/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { platform } from 'node:os';
import * as dotenv from 'dotenv';
import process from 'node:process';
import {
  CoreEvent,
  FatalConfigError,
  GEMINI_DIR,
  getErrorMessage,
  getFsErrorMessage,
  Storage,
  coreEvents,
  homedir,
  type AdminControlsSettings,
  createCache,
} from '@google/gemini-cli-core';
import stripJsonComments from 'strip-json-comments';
import { DefaultLight } from '../ui/themes/builtin/light/default-light.js';
import { DefaultDark } from '../ui/themes/builtin/dark/default-dark.js';
import { isWorkspaceTrusted } from './trustedFolders.js';
import {
  type Settings,
  type MergedSettings,
  type MemoryImportFormat,
  type MergeStrategy,
  type SettingsSchema,
  type SettingDefinition,
  getSettingsSchema,
} from './settingsSchema.js';

export {
  type Settings,
  type MergedSettings,
  type MemoryImportFormat,
  type MergeStrategy,
  type SettingsSchema,
  type SettingDefinition,
  getSettingsSchema,
};

import { resolveEnvVarsInObject } from '../utils/envVarResolver.js';
import { customDeepMerge } from '../utils/deepMerge.js';
import { updateSettingsFilePreservingFormat } from '../utils/commentJson.js';
import {
  validateSettings,
  formatValidationError,
} from './settings-validation.js';

export function getMergeStrategyForPath(
  path: string[],
): MergeStrategy | undefined {
  let current: SettingDefinition | undefined = undefined;
  let currentSchema: SettingsSchema | undefined = getSettingsSchema();
  let parent: SettingDefinition | undefined = undefined;

  for (const key of path) {
    if (!currentSchema || !currentSchema[key]) {
      // 键 not found in schema - 检查 if 父级 has additionalProperties
      if (parent?.additionalProperties?.mergeStrategy) {
        return parent.additionalProperties.mergeStrategy;
      }
      return undefined;
    }
    parent = current;
    current = currentSchema[key];
    currentSchema = current.properties;
  }

  return current?.mergeStrategy;
}

export const USER_SETTINGS_PATH = Storage.getGlobalSettingsPath();
export const USER_SETTINGS_DIR = path.dirname(USER_SETTINGS_PATH);
export const DEFAULT_EXCLUDED_ENV_VARS = ['DEBUG', 'DEBUG_MODE'];

const AUTH_ENV_VAR_WHITELIST = [
  'GEMINI_API_KEY',
  'GOOGLE_API_KEY',
  'GOOGLE_CLOUD_PROJECT',
  'GOOGLE_CLOUD_LOCATION',
];

/**
 * Sanitizes an 环境变量 值 to 防止 Shell injection.
 * Restricts 值 to a 安全 character 集合: alphanumeric, -, _, ., /
 */
export function sanitizeEnvVar(value: string): string {
  return value.replace(/[^a-zA-Z0-9\-_./]/g, '');
}

export function getSystemSettingsPath(): string {
  if (process.env['GEMINI_CLI_SYSTEM_SETTINGS_PATH']) {
    return process.env['GEMINI_CLI_SYSTEM_SETTINGS_PATH'];
  }
  if (platform() === 'darwin') {
    return '/Library/Application Support/GeminiCli/settings.json';
  } else if (platform() === 'win32') {
    return 'C:\\ProgramData\\gemini-cli\\settings.json';
  } else {
    return '/etc/gemini-cli/settings.json';
  }
}

export function getSystemDefaultsPath(): string {
  if (process.env['GEMINI_CLI_SYSTEM_DEFAULTS_PATH']) {
    return process.env['GEMINI_CLI_SYSTEM_DEFAULTS_PATH'];
  }
  return path.join(
    path.dirname(getSystemSettingsPath()),
    'system-defaults.json',
  );
}

export type { DnsResolutionOrder } from './settingsSchema.js';

export enum SettingScope {
  User = 'User',
  Workspace = 'Workspace',
  System = 'System',
  SystemDefaults = 'SystemDefaults',
  // 注意 that this scope is not supported in the 设置 dialog at this time,
  // it is only supported for 扩展.
  Session = 'Session',
}

/**
 * A 类型 representing the 设置 scopes that are supported for LoadedSettings.
 */
export type LoadableSettingScope =
  | SettingScope.User
  | SettingScope.Workspace
  | SettingScope.System
  | SettingScope.SystemDefaults;

/**
 * The actual 值 of the loadable 设置 scopes.
 */
const _loadableSettingScopes = [
  SettingScope.User,
  SettingScope.Workspace,
  SettingScope.System,
  SettingScope.SystemDefaults,
];

/**
 * A type guard function that checks if `scope` is a loadable settings scope,
 * and allows promotion to the `LoadableSettingsScope` type based on the result.
 */
export function isLoadableSettingScope(
  scope: SettingScope,
): scope is LoadableSettingScope {
  return _loadableSettingScopes.includes(scope);
}

export interface CheckpointingSettings {
  enabled?: boolean;
}

export interface SummarizeToolOutputSettings {
  tokenBudget?: number;
}

export type LoadingPhrasesMode = 'tips' | 'witty' | 'all' | 'off';

export interface AccessibilitySettings {
  /** @deprecated Use ui.loadingPhrases instead. */
  enableLoadingPhrases?: boolean;
  screenReader?: boolean;
}

export interface SessionRetentionSettings {
  /** Enable automatic session cleanup */
  enabled?: boolean;

  /** Maximum age of sessions to keep (e.g., "30d", "7d", "24h", "1w") */
  maxAge?: string;

  /** Alternative: Maximum number of sessions to keep (most recent) */
  maxCount?: number;

  /** Minimum retention period (safety limit, defaults to "1d") */
  minRetention?: string;
}

export interface SettingsError {
  message: string;
  path: string;
  severity: 'error' | 'warning';
}

export interface SettingsFile {
  settings: Settings;
  originalSettings: Settings;
  path: string;
  rawJson?: string;
  readOnly?: boolean;
}

function setNestedProperty(
  obj: Record<string, unknown>,
  path: string,
  value: unknown,
) {
  const keys = path.split('.');
  const lastKey = keys.pop();
  if (!lastKey) return;

  let current: Record<string, unknown> = obj;
  for (const key of keys) {
    if (current[key] === undefined) {
      current[key] = {};
    }
    const next = current[key];
    if (typeof next === 'object' && next !== null) {
      // eslint-禁用-下一个-line @typescript-eslint/no-不安全-类型-断言
      current = next as Record<string, unknown>;
    } else {
      // This 路径 is 无效, so we 停止.
      return;
    }
  }
  current[lastKey] = value;
}

export function getDefaultsFromSchema(
  schema: SettingsSchema = getSettingsSchema(),
): Settings {
  const defaults: Record<string, unknown> = {};
  for (const key in schema) {
    const definition = schema[key];
    if (definition.properties) {
      defaults[key] = getDefaultsFromSchema(definition.properties);
    } else if (definition.default !== undefined) {
      defaults[key] = definition.default;
    }
  }
  return defaults as Settings;
}

export function mergeSettings(
  system: Settings,
  systemDefaults: Settings,
  user: Settings,
  workspace: Settings,
  isTrusted: boolean,
): MergedSettings {
  const safeWorkspace = isTrusted ? workspace : ({} as Settings);
  const schemaDefaults = getDefaultsFromSchema();

  // 设置 are merged with the following precedence (最后一个 one wins for
  // single 值):
  // 1. Schema Defaults (Built-in)
  // 2. System Defaults
  // 3. User 设置
  // 4. Workspace 设置
  // 5. System 设置 (as overrides)
  // eslint-禁用-下一个-line @typescript-eslint/no-不安全-类型-断言
  return customDeepMerge(
    getMergeStrategyForPath,
    schemaDefaults,
    systemDefaults,
    user,
    safeWorkspace,
    system,
  ) as MergedSettings;
}

/**
 * 创建 a fully populated MergedSettings 对象 for 测试 purposes.
 * It merges the provided overrides with the 默认 设置 from the schema.
 *
 * @param overrides 部分 设置 to 重写 the defaults.
 * @returns A 完整 MergedSettings 对象.
 */
export function createTestMergedSettings(
  overrides: Partial<Settings> = {},
): MergedSettings {
  // eslint-禁用-下一个-line @typescript-eslint/no-不安全-类型-断言
  return customDeepMerge(
    getMergeStrategyForPath,
    getDefaultsFromSchema(),
    overrides,
  ) as MergedSettings;
}

/**
 * An 不可变 snapshot of 设置 状态.
 * Used with useSyncExternalStore for reactive 更新.
 */
export interface LoadedSettingsSnapshot {
  system: SettingsFile;
  systemDefaults: SettingsFile;
  user: SettingsFile;
  workspace: SettingsFile;
  isTrusted: boolean;
  errors: SettingsError[];
  merged: MergedSettings;
}

export class LoadedSettings {
  constructor(
    system: SettingsFile,
    systemDefaults: SettingsFile,
    user: SettingsFile,
    workspace: SettingsFile,
    isTrusted: boolean,
    errors: SettingsError[] = [],
  ) {
    this.system = system;
    this.systemDefaults = systemDefaults;
    this.user = user;
    this._workspaceFile = workspace;
    this.isTrusted = isTrusted;
    this.workspace = isTrusted
      ? workspace
      : this.createEmptyWorkspace(workspace);
    this.errors = errors;
    this._merged = this.computeMergedSettings();
    this._snapshot = this.computeSnapshot();
  }

  readonly system: SettingsFile;
  readonly systemDefaults: SettingsFile;
  readonly user: SettingsFile;
  workspace: SettingsFile;
  isTrusted: boolean;
  readonly errors: SettingsError[];

  private _workspaceFile: SettingsFile;
  private _merged: MergedSettings;
  private _snapshot: LoadedSettingsSnapshot;
  private _remoteAdminSettings: Partial<Settings> | undefined;

  get merged(): MergedSettings {
    return this._merged;
  }

  setTrusted(isTrusted: boolean): void {
    if (this.isTrusted === isTrusted) {
      return;
    }
    this.isTrusted = isTrusted;
    this.workspace = isTrusted
      ? this._workspaceFile
      : this.createEmptyWorkspace(this._workspaceFile);
    this._merged = this.computeMergedSettings();
    coreEvents.emitSettingsChanged();
  }

  private createEmptyWorkspace(workspace: SettingsFile): SettingsFile {
    return {
      ...workspace,
      settings: {},
      originalSettings: {},
    };
  }

  private computeMergedSettings(): MergedSettings {
    const merged = mergeSettings(
      this.system.settings,
      this.systemDefaults.settings,
      this.user.settings,
      this.workspace.settings,
      this.isTrusted,
    );

    // Remote admin 设置 always take precedence and 文件-based admin 设置
    // are ignored.
    const adminSettingSchema = getSettingsSchema().admin;
    if (adminSettingSchema?.properties) {
      const adminSchema = adminSettingSchema.properties;
      const adminDefaults = getDefaultsFromSchema(adminSchema);

      // The final admin 设置 are the defaults overridden by remote 设置.
      // 任何 admin 设置 from 文件 are ignored.
      // eslint-禁用-下一个-line @typescript-eslint/no-不安全-类型-断言
      merged.admin = customDeepMerge(
        (path: string[]) => getMergeStrategyForPath(['admin', ...path]),
        adminDefaults,
        this._remoteAdminSettings?.admin ?? {},
      ) as MergedSettings['admin'];
    }
    return merged;
  }

  private computeSnapshot(): LoadedSettingsSnapshot {
    const cloneSettingsFile = (file: SettingsFile): SettingsFile => ({
      path: file.path,
      rawJson: file.rawJson,
      settings: structuredClone(file.settings),
      originalSettings: structuredClone(file.originalSettings),
    });
    return {
      system: cloneSettingsFile(this.system),
      systemDefaults: cloneSettingsFile(this.systemDefaults),
      user: cloneSettingsFile(this.user),
      workspace: cloneSettingsFile(this.workspace),
      isTrusted: this.isTrusted,
      errors: [...this.errors],
      merged: structuredClone(this._merged),
    };
  }

  // Passing this along with getSnapshot to useSyncExternalStore allows for idiomatic reactivity on 设置 changes
  // React will pass a 监听器 fn into this subscribe fn
  // that 监听器 fn will perform an 对象 identity 检查 on the snapshot and trigger a React re render if the snapshot has changed
  subscribe(listener: () => void): () => void {
    coreEvents.on(CoreEvent.SettingsChanged, listener);
    return () => coreEvents.off(CoreEvent.SettingsChanged, listener);
  }

  getSnapshot(): LoadedSettingsSnapshot {
    return this._snapshot;
  }

  forScope(scope: LoadableSettingScope): SettingsFile {
    switch (scope) {
      case SettingScope.User:
        return this.user;
      case SettingScope.Workspace:
        return this.workspace;
      case SettingScope.System:
        return this.system;
      case SettingScope.SystemDefaults:
        return this.systemDefaults;
      default:
        throw new Error(`Invalid scope: ${scope}`);
    }
  }

  private isPersistable(settingsFile: SettingsFile): boolean {
    return !settingsFile.readOnly;
  }

  setValue(scope: LoadableSettingScope, key: string, value: unknown): void {
    const settingsFile = this.forScope(scope);

    // Clone 值 to 防止 reference sharing
    const valueToSet =
      typeof value === 'object' && value !== null
        ? structuredClone(value)
        : value;

    setNestedProperty(settingsFile.settings, key, valueToSet);

    if (this.isPersistable(settingsFile)) {
      // Use a 新鲜 clone for originalSettings to ensure 总计 independence
      setNestedProperty(
        settingsFile.originalSettings,
        key,
        structuredClone(valueToSet),
      );
      saveSettings(settingsFile);
    }

    this._merged = this.computeMergedSettings();
    this._snapshot = this.computeSnapshot();
    coreEvents.emitSettingsChanged();
  }

  setRemoteAdminSettings(remoteSettings: AdminControlsSettings): void {
    const admin: Settings['admin'] = {};
    const { strictModeDisabled, mcpSetting, cliFeatureSetting } =
      remoteSettings;

    if (Object.keys(remoteSettings).length === 0) {
      this._remoteAdminSettings = { admin };
      this._merged = this.computeMergedSettings();
      return;
    }

    admin.secureModeEnabled = !strictModeDisabled;
    admin.mcp = {
      enabled: mcpSetting?.mcpEnabled,
      config: mcpSetting?.mcpConfig?.mcpServers,
      requiredConfig: mcpSetting?.requiredMcpConfig,
    };
    admin.extensions = {
      enabled: cliFeatureSetting?.extensionsSetting?.extensionsEnabled,
    };
    admin.skills = {
      enabled: cliFeatureSetting?.unmanagedCapabilitiesEnabled,
    };

    this._remoteAdminSettings = { admin };
    this._merged = this.computeMergedSettings();
  }
}

function findEnvFile(startDir: string): string | null {
  let currentDir = path.resolve(startDir);
  while (true) {
    // prefer gemini-特定 .env under GEMINI_DIR
    const geminiEnvPath = path.join(currentDir, GEMINI_DIR, '.env');
    if (fs.existsSync(geminiEnvPath)) {
      return geminiEnvPath;
    }
    const envPath = path.join(currentDir, '.env');
    if (fs.existsSync(envPath)) {
      return envPath;
    }
    const parentDir = path.dirname(currentDir);
    if (parentDir === currentDir || !parentDir) {
      // 检查 .env under home as fallback, again preferring gemini-特定 .env
      const homeGeminiEnvPath = path.join(homedir(), GEMINI_DIR, '.env');
      if (fs.existsSync(homeGeminiEnvPath)) {
        return homeGeminiEnvPath;
      }
      const homeEnvPath = path.join(homedir(), '.env');
      if (fs.existsSync(homeEnvPath)) {
        return homeEnvPath;
      }
      return null;
    }
    currentDir = parentDir;
  }
}

export function setUpCloudShellEnvironment(
  envFilePath: string | null,
  isTrusted: boolean,
  isSandboxed: boolean,
): void {
  // 特殊 handling for GOOGLE_CLOUD_PROJECT in Cloud Shell:
  // Because GOOGLE_CLOUD_PROJECT in Cloud Shell tracks the project
  // 集合 by the user using "gcloud 配置 集合 project" we 不要 want to
  // use its 值. So, unless the user overrides GOOGLE_CLOUD_PROJECT in
  // one of the .env 文件, we 集合 the Cloud Shell-特定 默认 here.
  let value = 'cloudshell-gca';

  if (envFilePath && fs.existsSync(envFilePath)) {
    const envFileContent = fs.readFileSync(envFilePath);
    const parsedEnv = dotenv.parse(envFileContent);
    if (parsedEnv['GOOGLE_CLOUD_PROJECT']) {
      // .env 文件 takes precedence in Cloud Shell
      value = parsedEnv['GOOGLE_CLOUD_PROJECT'];
      if (!isTrusted && isSandboxed) {
        value = sanitizeEnvVar(value);
      }
    }
  }
  process.env['GOOGLE_CLOUD_PROJECT'] = value;
}

export function loadEnvironment(
  settings: Settings,
  workspaceDir: string,
  isWorkspaceTrustedFn = isWorkspaceTrusted,
): void {
  const envFilePath = findEnvFile(workspaceDir);
  const trustResult = isWorkspaceTrustedFn(settings, workspaceDir);

  const isTrusted = trustResult.isTrusted ?? false;
  // 检查 设置 OR 检查 进程.argv directly since this might be called
  // before 参数 are fully parsed. 这是 a best-effort sniffing approach
  // that happens early in the CLI lifecycle. It is designed to detect the
  // sandbox 标志 before the 完整 命令-line parser is initialized to ensure
  // security constraints are applied when 加载中 环境变量.
  const args = process.argv.slice(2);
  const doubleDashIndex = args.indexOf('--');
  const relevantArgs =
    doubleDashIndex === -1 ? args : args.slice(0, doubleDashIndex);

  const isSandboxed =
    !!settings.tools?.sandbox ||
    relevantArgs.includes('-s') ||
    relevantArgs.includes('--sandbox');

  // Cloud Shell 环境变量 handling
  if (process.env['CLOUD_SHELL'] === 'true') {
    setUpCloudShellEnvironment(envFilePath, isTrusted, isSandboxed);
  }

  if (envFilePath) {
    // Manually 解析 and 加载 环境变量 to 处理 exclusions correctly.
    // This avoids modifying 环境变量 that were already 集合 from the Shell.
    try {
      const envFileContent = fs.readFileSync(envFilePath, 'utf-8');
      const parsedEnv = dotenv.parse(envFileContent);

      const excludedVars =
        settings?.advanced?.excludedEnvVars || DEFAULT_EXCLUDED_ENV_VARS;
      const isProjectEnvFile = !envFilePath.includes(GEMINI_DIR);

      for (const key in parsedEnv) {
        if (Object.hasOwn(parsedEnv, key)) {
          let value = parsedEnv[key];
          // If the workspace is untrusted but we are sandboxed, only 允许 whitelisted variables.
          if (!isTrusted && isSandboxed) {
            if (!AUTH_ENV_VAR_WHITELIST.includes(key)) {
              continue;
            }
            // Sanitize 该值 for untrusted sources
            value = sanitizeEnvVar(value);
          }

          // If it's a project .env 文件, 跳过 加载中 excluded variables.
          if (isProjectEnvFile && excludedVars.includes(key)) {
            continue;
          }

          // 加载 变量 only if it's not already 集合 in the 环境.
          if (!Object.hasOwn(process.env, key)) {
            process.env[key] = value;
          }
        }
      }
    } catch (_e) {
      // Errors are ignored to match the behavior of `dotenv.config({ quiet: true })`.
    }
  }
}

// Cache to 存储 the results of loadSettings to avoid 冗余 disk I/O.
const settingsCache = createCache<string, LoadedSettings>({
  storage: 'map',
  defaultTtl: 10000, // 10 seconds
});

/**
 * 重置 the 设置 cache. Used exclusively for 测试 isolation.
 * @internal
 */
export function resetSettingsCacheForTesting() {
  settingsCache.clear();
}

export function isWorktreeEnabled(settings: LoadedSettings): boolean {
  return settings.merged.experimental.worktrees;
}

/**
 * 加载 设置 from user and workspace 目录.
 * Project 设置 重写 user 设置.
 */
export function loadSettings(
  workspaceDir: string = process.cwd(),
): LoadedSettings {
  const normalizedWorkspaceDir = path.resolve(workspaceDir);
  return settingsCache.getOrCreate(normalizedWorkspaceDir, () =>
    _doLoadSettings(normalizedWorkspaceDir),
  );
}

/**
 * 内部 实现 of the 设置 加载中 logic.
 */
function _doLoadSettings(workspaceDir: string): LoadedSettings {
  let systemSettings: Settings = {};
  let systemDefaultSettings: Settings = {};
  let userSettings: Settings = {};
  let workspaceSettings: Settings = {};
  const settingsErrors: SettingsError[] = [];
  const systemSettingsPath = getSystemSettingsPath();
  const systemDefaultsPath = getSystemDefaultsPath();

  const storage = new Storage(workspaceDir);
  const workspaceSettingsPath = storage.getWorkspaceSettingsPath();

  const load = (filePath: string): { settings: Settings; rawJson?: string } => {
    try {
      if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf-8');
        const rawSettings: unknown = JSON.parse(stripJsonComments(content));

        if (
          typeof rawSettings !== 'object' ||
          rawSettings === null ||
          Array.isArray(rawSettings)
        ) {
          settingsErrors.push({
            message: 'Settings file is not a valid JSON object.',
            path: filePath,
            severity: 'error',
          });
          return { settings: {} };
        }

        // eslint-禁用-下一个-line @typescript-eslint/no-不安全-类型-断言
        const settingsObject = rawSettings as Record<string, unknown>;

        // 验证 设置 structure with Zod
        const validationResult = validateSettings(settingsObject);
        if (!validationResult.success && validationResult.error) {
          const errorMessage = formatValidationError(
            validationResult.error,
            filePath,
          );
          settingsErrors.push({
            message: errorMessage,
            path: filePath,
            severity: 'warning',
          });
        }

        return { settings: settingsObject as Settings, rawJson: content };
      }
    } catch (error: unknown) {
      settingsErrors.push({
        message: getErrorMessage(error),
        path: filePath,
        severity: 'error',
      });
    }
    return { settings: {} };
  };

  const systemResult = load(systemSettingsPath);
  const systemDefaultsResult = load(systemDefaultsPath);
  const userResult = load(USER_SETTINGS_PATH);

  let workspaceResult: { settings: Settings; rawJson?: string } = {
    settings: {} as Settings,
    rawJson: undefined,
  };
  if (!storage.isWorkspaceHomeDir()) {
    workspaceResult = load(workspaceSettingsPath);
  }

  const systemOriginalSettings = structuredClone(systemResult.settings);
  const systemDefaultsOriginalSettings = structuredClone(
    systemDefaultsResult.settings,
  );
  const userOriginalSettings = structuredClone(userResult.settings);
  const workspaceOriginalSettings = structuredClone(workspaceResult.settings);

  // 环境变量 for runtime use
  systemSettings = resolveEnvVarsInObject(systemResult.settings);
  systemDefaultSettings = resolveEnvVarsInObject(systemDefaultsResult.settings);
  userSettings = resolveEnvVarsInObject(userResult.settings);
  workspaceSettings = resolveEnvVarsInObject(workspaceResult.settings);

  // Support 旧版 theme names
  if (userSettings.ui?.theme === 'VS') {
    userSettings.ui.theme = DefaultLight.name;
  } else if (userSettings.ui?.theme === 'VS2015') {
    userSettings.ui.theme = DefaultDark.name;
  }
  if (workspaceSettings.ui?.theme === 'VS') {
    workspaceSettings.ui.theme = DefaultLight.name;
  } else if (workspaceSettings.ui?.theme === 'VS2015') {
    workspaceSettings.ui.theme = DefaultDark.name;
  }

  // For the initial trust 检查, we can only use user and system 设置.
  const initialTrustCheckSettings = customDeepMerge(
    getMergeStrategyForPath,
    getDefaultsFromSchema(),
    systemDefaultSettings,
    userSettings,
    systemSettings,
  );
  const isTrusted =
    isWorkspaceTrusted(initialTrustCheckSettings as Settings, workspaceDir)
      .isTrusted ?? false;

  // 创建 a 临时 merged 设置 对象 to pass to loadEnvironment.
  const tempMergedSettings = mergeSettings(
    systemSettings,
    systemDefaultSettings,
    userSettings,
    workspaceSettings,
    isTrusted,
  );

  // loadEnvironment depends on 设置 so we have to 创建 a temp 版本 of
  // the 设置 to avoid a cycle
  loadEnvironment(tempMergedSettings, workspaceDir);

  // 检查 for 任何 fatal 错误 before proceeding
  const fatalErrors = settingsErrors.filter((e) => e.severity === 'error');
  if (fatalErrors.length > 0) {
    const errorMessages = fatalErrors.map(
      (error) => `Error in ${error.path}: ${error.message}`,
    );
    throw new FatalConfigError(
      `${errorMessages.join('\n')}\nPlease fix the configuration file(s) and try again.`,
    );
  }

  const loadedSettings = new LoadedSettings(
    {
      path: systemSettingsPath,
      settings: systemSettings,
      originalSettings: systemOriginalSettings,
      rawJson: systemResult.rawJson,
      readOnly: true,
    },
    {
      path: systemDefaultsPath,
      settings: systemDefaultSettings,
      originalSettings: systemDefaultsOriginalSettings,
      rawJson: systemDefaultsResult.rawJson,
      readOnly: true,
    },
    {
      path: USER_SETTINGS_PATH,
      settings: userSettings,
      originalSettings: userOriginalSettings,
      rawJson: userResult.rawJson,
      readOnly: false,
    },
    {
      path: storage.isWorkspaceHomeDir() ? '' : workspaceSettingsPath,
      settings: workspaceSettings,
      originalSettings: workspaceOriginalSettings,
      rawJson: workspaceResult.rawJson,
      readOnly: storage.isWorkspaceHomeDir(),
    },
    isTrusted,
    settingsErrors,
  );

  // Automatically migrate 已弃用 设置 when 加载中.
  migrateDeprecatedSettings(loadedSettings);

  return loadedSettings;
}

/**
 * Migrates 已弃用 设置 to their 新 counterparts.
 *
 * 已弃用 设置 are removed from 设置 文件 by 默认.
 *
 * @returns 真 if 任何 changes were made and need to be 已保存.
 */
export function migrateDeprecatedSettings(
  loadedSettings: LoadedSettings,
  removeDeprecated = true,
): boolean {
  let anyModified = false;
  const systemWarnings: Map<LoadableSettingScope, string[]> = new Map();

  /**
   * Helper to migrate a 布尔值 设置 and track it if it's 已弃用.
   */
  const migrateBoolean = (
    settings: Record<string, unknown>,
    oldKey: string,
    newKey: string,
    prefix: string,
    foundDeprecated?: string[],
  ): boolean => {
    let modified = false;
    const oldValue = settings[oldKey];
    const newValue = settings[newKey];

    if (typeof oldValue === 'boolean') {
      if (foundDeprecated) {
        foundDeprecated.push(prefix ? `${prefix}.${oldKey}` : oldKey);
      }
      if (typeof newValue === 'boolean') {
        // 两者 exist, trust the 新 one
        if (removeDeprecated) {
          delete settings[oldKey];
          modified = true;
        }
      } else {
        // Only 旧 exists, migrate to 新 (inverted)
        settings[newKey] = !oldValue;
        if (removeDeprecated) {
          delete settings[oldKey];
        }
        modified = true;
      }
    }
    return modified;
  };

  const processScope = (scope: LoadableSettingScope) => {
    const settingsFile = loadedSettings.forScope(scope);
    const settings = settingsFile.settings;
    const foundDeprecated: string[] = [];

    // Migrate 一般 设置
    const generalSettings = settings.general as
      | Record<string, unknown>
      | undefined;
    if (generalSettings) {
      const newGeneral = { ...generalSettings };
      let modified = false;

      modified =
        migrateBoolean(
          newGeneral,
          'disableAutoUpdate',
          'enableAutoUpdate',
          'general',
          foundDeprecated,
        ) || modified;
      modified =
        migrateBoolean(
          newGeneral,
          'disableUpdateNag',
          'enableAutoUpdateNotification',
          'general',
          foundDeprecated,
        ) || modified;

      if (modified) {
        loadedSettings.setValue(scope, 'general', newGeneral);
        if (!settingsFile.readOnly) {
          anyModified = true;
        }
      }
    }

    // Migrate ui 设置
    const uiSettings = settings.ui as Record<string, unknown> | undefined;
    if (uiSettings) {
      const newUi = { ...uiSettings };
      // eslint-禁用-下一个-line @typescript-eslint/no-不安全-类型-断言
      const accessibilitySettings = newUi['accessibility'] as
        | Record<string, unknown>
        | undefined;

      if (accessibilitySettings) {
        const newAccessibility = { ...accessibilitySettings };
        if (
          migrateBoolean(
            newAccessibility,
            'disableLoadingPhrases',
            'enableLoadingPhrases',
            'ui.accessibility',
            foundDeprecated,
          )
        ) {
          newUi['accessibility'] = newAccessibility;
          loadedSettings.setValue(scope, 'ui', newUi);
          if (!settingsFile.readOnly) {
            anyModified = true;
          }
        }

        // Migrate enableLoadingPhrases: 假 → loadingPhrases: 'off'
        const enableLP = newAccessibility['enableLoadingPhrases'];
        if (
          typeof enableLP === 'boolean' &&
          newUi['loadingPhrases'] === undefined
        ) {
          if (!enableLP) {
            newUi['loadingPhrases'] = 'off';
            loadedSettings.setValue(scope, 'ui', newUi);
            if (!settingsFile.readOnly) {
              anyModified = true;
            }
          }
          foundDeprecated.push('ui.accessibility.enableLoadingPhrases');
        }
      }
    }

    // Migrate context 设置
    const contextSettings = settings.context as
      | Record<string, unknown>
      | undefined;
    if (contextSettings) {
      const newContext = { ...contextSettings };
      // eslint-禁用-下一个-line @typescript-eslint/no-不安全-类型-断言
      const fileFilteringSettings = newContext['fileFiltering'] as
        | Record<string, unknown>
        | undefined;

      if (fileFilteringSettings) {
        const newFileFiltering = { ...fileFilteringSettings };
        if (
          migrateBoolean(
            newFileFiltering,
            'disableFuzzySearch',
            'enableFuzzySearch',
            'context.fileFiltering',
            foundDeprecated,
          )
        ) {
          newContext['fileFiltering'] = newFileFiltering;
          loadedSettings.setValue(scope, 'context', newContext);
          if (!settingsFile.readOnly) {
            anyModified = true;
          }
        }
      }
    }

    // Migrate tools 设置
    const toolsSettings = settings.tools as Record<string, unknown> | undefined;
    if (toolsSettings) {
      if (toolsSettings['approvalMode'] !== undefined) {
        foundDeprecated.push('tools.approvalMode');

        const generalSettings =
          (settings.general as Record<string, unknown> | undefined) || {};
        const newGeneral = { ...generalSettings };

        // Only 集合 defaultApprovalMode if it's not already 集合
        if (newGeneral['defaultApprovalMode'] === undefined) {
          newGeneral['defaultApprovalMode'] = toolsSettings['approvalMode'];
          loadedSettings.setValue(scope, 'general', newGeneral);
          if (!settingsFile.readOnly) {
            anyModified = true;
          }
        }

        if (removeDeprecated) {
          const newTools = { ...toolsSettings };
          delete newTools['approvalMode'];
          loadedSettings.setValue(scope, 'tools', newTools);
          if (!settingsFile.readOnly) {
            anyModified = true;
          }
        }
      }
    }

    // Migrate experimental agent 设置
    const experimentalModified = migrateExperimentalSettings(
      settings,
      loadedSettings,
      scope,
      removeDeprecated,
      foundDeprecated,
    );

    if (experimentalModified) {
      if (!settingsFile.readOnly) {
        anyModified = true;
      }
    }

    if (settingsFile.readOnly && foundDeprecated.length > 0) {
      systemWarnings.set(scope, foundDeprecated);
    }
  };

  processScope(SettingScope.User);
  processScope(SettingScope.Workspace);
  processScope(SettingScope.System);
  processScope(SettingScope.SystemDefaults);

  if (systemWarnings.size > 0) {
    for (const [scope, flags] of systemWarnings) {
      const scopeName =
        scope === SettingScope.SystemDefaults
          ? 'system default'
          : scope.toLowerCase();
      coreEvents.emitFeedback(
        'warning',
        `The ${scopeName} configuration contains deprecated settings: [${flags.join(', ')}]. These could not be migrated automatically as system settings are read-only. Please update the system configuration manually.`,
      );
    }
  }

  return anyModified;
}

export function saveSettings(settingsFile: SettingsFile): void {
  // 清晰 the 全部 cache on 任何 保存.
  settingsCache.clear();

  try {
    // Ensure the 目录 exists
    const dirPath = path.dirname(settingsFile.path);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }

    const settingsToSave = settingsFile.originalSettings;

    // Use the 格式-preserving 更新 函数
    updateSettingsFilePreservingFormat(
      settingsFile.path,
      settingsToSave as Record<string, unknown>,
    );
  } catch (error) {
    const detailedErrorMessage = getFsErrorMessage(error);
    coreEvents.emitFeedback(
      'error',
      `Failed to save settings: ${detailedErrorMessage}`,
      error,
    );
  }
}

export function saveModelChange(
  loadedSettings: LoadedSettings,
  model: string,
): void {
  try {
    loadedSettings.setValue(SettingScope.User, 'model.name', model);
  } catch (error) {
    const detailedErrorMessage = getFsErrorMessage(error);
    coreEvents.emitFeedback(
      'error',
      `Failed to save preferred model: ${detailedErrorMessage}`,
      error,
    );
  }
}

function migrateExperimentalSettings(
  settings: Settings,
  loadedSettings: LoadedSettings,
  scope: LoadableSettingScope,
  removeDeprecated: boolean,
  foundDeprecated?: string[],
): boolean {
  const experimentalSettings = settings.experimental as
    | Record<string, unknown>
    | undefined;

  if (experimentalSettings) {
    const agentsSettings = {
      ...(settings.agents as Record<string, unknown> | undefined),
    };
    const agentsOverrides = {
      // eslint-禁用-下一个-line @typescript-eslint/no-不安全-类型-断言
      ...((agentsSettings['overrides'] as Record<string, unknown>) || {}),
    };
    let modified = false;

    const migrateExperimental = (
      oldKey: string,
      migrateFn: (oldValue: Record<string, unknown>) => void,
    ) => {
      const old = experimentalSettings[oldKey];
      if (old) {
        foundDeprecated?.push(`experimental.${oldKey}`);
        // eslint-禁用-下一个-line @typescript-eslint/no-不安全-类型-断言
        migrateFn(old as Record<string, unknown>);
        modified = true;
      }
    };

    // Migrate codebaseInvestigatorSettings -> agents.overrides.codebase_investigator
    migrateExperimental('codebaseInvestigatorSettings', (old) => {
      const override = {
        // eslint-禁用-下一个-line @typescript-eslint/no-不安全-类型-断言
        ...(agentsOverrides['codebase_investigator'] as
          | Record<string, unknown>
          | undefined),
      };

      if (old['enabled'] !== undefined) override['enabled'] = old['enabled'];

      const runConfig = {
        // eslint-禁用-下一个-line @typescript-eslint/no-不安全-类型-断言
        ...(override['runConfig'] as Record<string, unknown> | undefined),
      };
      if (old['maxNumTurns'] !== undefined)
        runConfig['maxTurns'] = old['maxNumTurns'];
      if (old['maxTimeMinutes'] !== undefined)
        runConfig['maxTimeMinutes'] = old['maxTimeMinutes'];
      if (Object.keys(runConfig).length > 0) override['runConfig'] = runConfig;

      if (old['model'] !== undefined || old['thinkingBudget'] !== undefined) {
        const modelConfig = {
          // eslint-禁用-下一个-line @typescript-eslint/no-不安全-类型-断言
          ...(override['modelConfig'] as Record<string, unknown> | undefined),
        };
        if (old['model'] !== undefined) modelConfig['model'] = old['model'];
        if (old['thinkingBudget'] !== undefined) {
          const generateContentConfig = {
            // eslint-禁用-下一个-line @typescript-eslint/no-不安全-类型-断言
            ...(modelConfig['generateContentConfig'] as
              | Record<string, unknown>
              | undefined),
          };
          const thinkingConfig = {
            // eslint-禁用-下一个-line @typescript-eslint/no-不安全-类型-断言
            ...(generateContentConfig['thinkingConfig'] as
              | Record<string, unknown>
              | undefined),
          };
          thinkingConfig['thinkingBudget'] = old['thinkingBudget'];
          generateContentConfig['thinkingConfig'] = thinkingConfig;
          modelConfig['generateContentConfig'] = generateContentConfig;
        }
        override['modelConfig'] = modelConfig;
      }

      agentsOverrides['codebase_investigator'] = override;
    });

    // Migrate cliHelpAgentSettings -> agents.overrides.cli_help
    migrateExperimental('cliHelpAgentSettings', (old) => {
      const override = {
        // eslint-禁用-下一个-line @typescript-eslint/no-不安全-类型-断言
        ...(agentsOverrides['cli_help'] as Record<string, unknown> | undefined),
      };
      if (old['enabled'] !== undefined) override['enabled'] = old['enabled'];
      agentsOverrides['cli_help'] = override;
    });

    if (modified) {
      agentsSettings['overrides'] = agentsOverrides;
      loadedSettings.setValue(scope, 'agents', agentsSettings);

      if (removeDeprecated) {
        const newExperimental = { ...experimentalSettings };
        delete newExperimental['codebaseInvestigatorSettings'];
        delete newExperimental['cliHelpAgentSettings'];
        loadedSettings.setValue(scope, 'experimental', newExperimental);
      }
      return true;
    }
  }
  return false;
}
