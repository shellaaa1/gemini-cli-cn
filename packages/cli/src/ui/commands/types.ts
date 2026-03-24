/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ReactNode } from 'react';
import type {
  HistoryItemWithoutId,
  HistoryItem,
  ConfirmationRequest,
} from '../types.js';
import type {
  GitService,
  Logger,
  CommandActionReturn,
  AgentDefinition,
  AgentLoopContext,
} from '@google/gemini-cli-core';
import type { LoadedSettings } from '../../config/settings.js';
import type { UseHistoryManagerReturn } from '../hooks/useHistoryManager.js';
import type { SessionStatsState } from '../contexts/SessionContext.js';
import type {
  ExtensionUpdateAction,
  ExtensionUpdateStatus,
} from '../state/extensions.js';

// Grouped dependencies for clarity and easier mocking
export interface CommandContext {
  // Invocation 属性 for when 命令 are called.
  invocation?: {
    /** The raw, untrimmed input string from the user. */
    raw: string;
    /** The primary name of the command that was matched. */
    name: string;
    /** The arguments string that follows the command name. */
    args: string;
  };
  // Core services and 配置
  services: {
    // 待办(abhipatel12): Ensure that 配置 is never 空.
    agentContext: AgentLoopContext | null;
    settings: LoadedSettings;
    git: GitService | undefined;
    logger: Logger;
  };
  // UI 状态 and history management
  ui: {
    /** Adds a new item to the history display. */
    addItem: UseHistoryManagerReturn['addItem'];
    /** Clears all history items and the console screen. */
    clear: () => void;
    /**
     * 设置 the transient 调试 消息 displayed in the application footer in 调试 mode.
     */
    setDebugMessage: (message: string) => void;
    /** The currently pending history item, if any. */
    pendingItem: HistoryItemWithoutId | null;
    /**
     * Sets a pending item in the history, which is useful for indicating
     * that a long-running operation is in progress.
     *
     * @param item The history item to display as pending, or `null` to clear.
     */
    setPendingItem: (item: HistoryItemWithoutId | null) => void;
    /**
     * 加载 a 新 集合 of history items, replacing the 当前 history.
     *
     * @param history The 数组 of history items to 加载.
     * @param postLoadInput 可选 文本 to 集合 in the 输入 buffer after 加载中 history.
     */
    loadHistory: (history: HistoryItem[], postLoadInput?: string) => void;
    /** Toggles a special display mode. */
    toggleCorgiMode: () => void;
    toggleDebugProfiler: () => void;
    toggleVimEnabled: () => Promise<boolean>;
    reloadCommands: () => void;
    openAgentConfigDialog: (
      name: string,
      displayName: string,
      definition: AgentDefinition,
    ) => void;
    extensionsUpdateState: Map<string, ExtensionUpdateStatus>;
    dispatchExtensionStateUpdate: (action: ExtensionUpdateAction) => void;
    addConfirmUpdateExtensionRequest: (value: ConfirmationRequest) => void;
    /**
     * 设置 a confirmation 请求 to be displayed to the user.
     *
     * @param 值 The confirmation 请求 details.
     */
    setConfirmationRequest: (value: ConfirmationRequest) => void;
    removeComponent: () => void;
    toggleBackgroundShell: () => void;
    toggleShortcutsHelp: () => void;
  };
  // Session-特定 数据
  session: {
    stats: SessionStatsState;
    /** A transient list of shell commands the user has approved for this session. */
    sessionShellAllowlist: Set<string>;
  };
  // 标志 to indicate if an overwrite 已被 confirmed
  overwriteConfirmed?: boolean;
}

/** The return type for a command action that results in the app quitting. */
export interface QuitActionReturn {
  type: 'quit';
  messages: HistoryItem[];
}

/**
 * The 返回 类型 for a 命令 动作 that needs to 打开 a dialog.
 */
export interface OpenDialogActionReturn {
  type: 'dialog';
  props?: Record<string, unknown>;

  dialog:
    | 'help'
    | 'auth'
    | 'theme'
    | 'editor'
    | 'privacy'
    | 'settings'
    | 'sessionBrowser'
    | 'model'
    | 'agentConfig'
    | 'permissions';
}

/**
 * The 返回 类型 for a 命令 动作 that needs to 暂停 and 请求
 * confirmation for a 集合 of Shell 命令 before proceeding.
 */
export interface ConfirmShellCommandsActionReturn {
  type: 'confirm_shell_commands';
  /** The list of shell commands that require user confirmation. */
  commandsToConfirm: string[];
  /** The original invocation context to be re-run after confirmation. */
  originalInvocation: {
    raw: string;
  };
}

export interface ConfirmActionReturn {
  type: 'confirm_action';
  /** The React node to display as the confirmation prompt. */
  prompt: ReactNode;
  /** The original invocation context to be re-run after confirmation. */
  originalInvocation: {
    raw: string;
  };
}

export interface OpenCustomDialogActionReturn {
  type: 'custom_dialog';
  component: ReactNode;
}

/**
 * The 返回 类型 for a 命令 动作 that specifically 处理 logout logic,
 * signaling the application to explicitly transition to an unauthenticated 状态.
 */
export interface LogoutActionReturn {
  type: 'logout';
}

export type SlashCommandActionReturn =
  | CommandActionReturn<HistoryItemWithoutId[]>
  | QuitActionReturn
  | OpenDialogActionReturn
  | ConfirmShellCommandsActionReturn
  | ConfirmActionReturn
  | OpenCustomDialogActionReturn
  | LogoutActionReturn;

export enum CommandKind {
  BUILT_IN = 'built-in',
  USER_FILE = 'user-file',
  WORKSPACE_FILE = 'workspace-file',
  EXTENSION_FILE = 'extension-file',
  MCP_PROMPT = 'mcp-prompt',
  AGENT = 'agent',
  SKILL = 'skill',
}

// The standardized contract for 任何 命令 in the system.
export interface SlashCommand {
  name: string;
  altNames?: string[];
  description: string;
  hidden?: boolean;
  /**
   * 可选 grouping label for slash completion UI sections.
   * 命令 with the 相同 label are rendered under one separator.
   */
  suggestionGroup?: string;

  kind: CommandKind;

  /**
   * Controls whether the 命令 auto-executes when 选中 with Enter.
   *
   * 如果为真, pressing Enter on the suggestion will 执行 the 命令 immediately.
   * 如果为假 or 未定义, pressing Enter will autocomplete the 命令 into the prompt window.
   */
  autoExecute?: boolean;

  /**
   * Whether this 命令 can be safely executed while the agent is 忙碌 (e.g. streaming a 响应).
   */
  isSafeConcurrent?: boolean;

  // 可选 metadata for 扩展 命令
  extensionName?: string;
  extensionId?: string;

  // 可选 metadata for MCP 命令
  mcpServerName?: string;

  // The 动作 to 运行. 可选 for 父级 命令 that only 分组 子-命令.
  action?: (
    context: CommandContext,
    args: string, // 待办: 移除 args. CommandContext now contains the 完整 invocation.
  ) =>
    | void
    | SlashCommandActionReturn
    | Promise<void | SlashCommandActionReturn>;

  // Provides argument completion (e.g., completing a tag for `/resume resume <tag>`).
  completion?: (
    context: CommandContext,
    partialArg: string,
  ) => Promise<string[]> | string[];

  /**
   * Whether to show the 加载中 indicator while fetching completions.
   * 默认为 真. 集合 to 假 for fast completions to avoid flicker.
   */
  showCompletionLoading?: boolean;

  subCommands?: SlashCommand[];
}
