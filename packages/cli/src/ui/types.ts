/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  type CompressionStatus,
  type GeminiCLIExtension,
  type MCPServerConfig,
  type ThoughtSummary,
  type SerializableConfirmationDetails,
  type ToolResultDisplay,
  type RetrieveUserQuotaResponse,
  type SkillDefinition,
  type AgentDefinition,
  type ApprovalMode,
  type Kind,
  CoreToolCallStatus,
  checkExhaustive,
} from '@google/gemini-cli-core';
import type { PartListUnion } from '@google/genai';
import { type ReactNode } from 'react';

export type { ThoughtSummary, SkillDefinition };

export enum AuthState {
  // Attempting to authenticate or re-authenticate
  Unauthenticated = 'unauthenticated',
  // Auth dialog is 打开 for user to select auth 方法
  Updating = 'updating',
  // 等待中 for user to 输入 API 键
  AwaitingApiKeyInput = 'awaiting_api_key_input',
  // Successfully authenticated
  Authenticated = 'authenticated',
  // 等待中 for the user to 重启 after a Google login
  AwaitingGoogleLoginRestart = 'awaiting_google_login_restart',
}

// Only defining the 状态 enum needed by the UI
export enum StreamingState {
  Idle = 'idle',
  Responding = 'responding',
  WaitingForConfirmation = 'waiting_for_confirmation',
}

// Copied from server/src/core/turn.ts for CLI usage
export enum GeminiEventType {
  Content = 'content',
  ToolCallRequest = 'tool_call_request',
  // 添加 其他 事件 类型 if the UI 钩子 needs to 处理 them
}

export enum ToolCallStatus {
  Pending = 'Pending',
  Canceled = 'Canceled',
  Confirming = 'Confirming',
  Executing = 'Executing',
  Success = 'Success',
  Error = 'Error',
}

/**
 * Maps core tool 调用 状态 to a simplified UI 状态.
 */
export function mapCoreStatusToDisplayStatus(
  coreStatus: CoreToolCallStatus,
): ToolCallStatus {
  switch (coreStatus) {
    case CoreToolCallStatus.Validating:
      return ToolCallStatus.Pending;
    case CoreToolCallStatus.AwaitingApproval:
      return ToolCallStatus.Confirming;
    case CoreToolCallStatus.Executing:
      return ToolCallStatus.Executing;
    case CoreToolCallStatus.Success:
      return ToolCallStatus.Success;
    case CoreToolCallStatus.Cancelled:
      return ToolCallStatus.Canceled;
    case CoreToolCallStatus.Error:
      return ToolCallStatus.Error;
    case CoreToolCallStatus.Scheduled:
      return ToolCallStatus.Pending;
    default:
      return checkExhaustive(coreStatus);
  }
}

export interface ToolCallEvent {
  type: 'tool_call';
  status: CoreToolCallStatus;
  callId: string;
  name: string;
  args: Record<string, never>;
  resultDisplay: ToolResultDisplay | undefined;
  confirmationDetails: SerializableConfirmationDetails | undefined;
  correlationId?: string;
}

export interface IndividualToolCallDisplay {
  callId: string;
  parentCallId?: string;
  name: string;
  description: string;
  resultDisplay: ToolResultDisplay | undefined;
  status: CoreToolCallStatus;
  // 真 when the tool was initiated directly by the user (slash/@/Shell flows).
  isClientInitiated?: boolean;
  kind?: Kind;
  confirmationDetails: SerializableConfirmationDetails | undefined;
  renderOutputAsMarkdown?: boolean;
  ptyId?: number;
  outputFile?: string;
  correlationId?: string;
  approvalMode?: ApprovalMode;
  progressMessage?: string;
  originalRequestName?: string;
  progress?: number;
  progressTotal?: number;
}

export interface CompressionProps {
  isPending: boolean;
  originalTokenCount: number | null;
  newTokenCount: number | null;
  compressionStatus: CompressionStatus | null;
}

/**
 * For use when you want no icon.
 */
export const emptyIcon = '  ';

export interface HistoryItemBase {
  text?: string; // 文本 内容 for user/gemini/信息/错误 messages
}

export type HistoryItemUser = HistoryItemBase & {
  type: 'user';
  text: string;
};

export type HistoryItemGemini = HistoryItemBase & {
  type: 'gemini';
  text: string;
};

export type HistoryItemGeminiContent = HistoryItemBase & {
  type: 'gemini_content';
  text: string;
};

export type HistoryItemInfo = HistoryItemBase & {
  type: 'info';
  text: string;
  secondaryText?: string;
  icon?: string;
  color?: string;
  marginBottom?: number;
};

export type HistoryItemError = HistoryItemBase & {
  type: 'error';
  text: string;
};

export type HistoryItemWarning = HistoryItemBase & {
  type: 'warning';
  text: string;
};

export type HistoryItemAbout = HistoryItemBase & {
  type: 'about';
  cliVersion: string;
  osVersion: string;
  sandboxEnv: string;
  modelVersion: string;
  selectedAuthType: string;
  gcpProject: string;
  ideClient: string;
  userEmail?: string;
  tier?: string;
};

export type HistoryItemHelp = HistoryItemBase & {
  type: 'help';
  timestamp: Date;
};

export interface HistoryItemQuotaBase extends HistoryItemBase {
  selectedAuthType?: string;
  userEmail?: string;
  tier?: string;
  currentModel?: string;
  pooledRemaining?: number;
  pooledLimit?: number;
  pooledResetTime?: string;
}

export interface QuotaStats {
  remaining: number | undefined;
  limit: number | undefined;
  resetTime?: string;
}

export type HistoryItemStats = HistoryItemQuotaBase & {
  type: 'stats';
  duration: string;
  quotas?: RetrieveUserQuotaResponse;
  creditBalance?: number;
};

export type HistoryItemModelStats = HistoryItemQuotaBase & {
  type: 'model_stats';
};

export type HistoryItemToolStats = HistoryItemBase & {
  type: 'tool_stats';
};

export type HistoryItemModel = HistoryItemBase & {
  type: 'model';
  model: string;
};

export type HistoryItemQuit = HistoryItemBase & {
  type: 'quit';
  duration: string;
};

export type HistoryItemToolGroup = HistoryItemBase & {
  type: 'tool_group';
  tools: IndividualToolCallDisplay[];
  borderTop?: boolean;
  borderBottom?: boolean;
  borderColor?: string;
  borderDimColor?: boolean;
};

export type HistoryItemUserShell = HistoryItemBase & {
  type: 'user_shell';
  text: string;
};

export type HistoryItemCompression = HistoryItemBase & {
  type: 'compression';
  compression: CompressionProps;
};

export type HistoryItemExtensionsList = HistoryItemBase & {
  type: 'extensions_list';
  extensions: GeminiCLIExtension[];
};

export interface ChatDetail {
  name: string;
  mtime: string;
}

export type HistoryItemThinking = HistoryItemBase & {
  type: 'thinking';
  thought: ThoughtSummary;
};

export type HistoryItemHint = HistoryItemBase & {
  type: 'hint';
  text: string;
};

export type HistoryItemChatList = HistoryItemBase & {
  type: 'chat_list';
  chats: ChatDetail[];
};

export interface ToolDefinition {
  name: string;
  displayName: string;
  description?: string;
}

export type HistoryItemToolsList = HistoryItemBase & {
  type: 'tools_list';
  tools: ToolDefinition[];
  showDescriptions: boolean;
};

export type HistoryItemSkillsList = HistoryItemBase & {
  type: 'skills_list';
  skills: SkillDefinition[];
  showDescriptions: boolean;
};

export type AgentDefinitionJson = Pick<
  AgentDefinition,
  'name' | 'displayName' | 'description' | 'kind'
>;

export type HistoryItemAgentsList = HistoryItemBase & {
  type: 'agents_list';
  agents: AgentDefinitionJson[];
};

// JSON-friendly 类型 for using as a simple 数据模型 showing 信息 about an
// MCP Server.
export interface JsonMcpTool {
  serverName: string;
  name: string;
  description?: string;
  schema?: {
    parametersJsonSchema?: unknown;
    parameters?: unknown;
  };
}

export interface JsonMcpPrompt {
  serverName: string;
  name: string;
  description?: string;
}

export interface JsonMcpResource {
  serverName: string;
  name?: string;
  uri?: string;
  mimeType?: string;
  description?: string;
}

export type HistoryItemMcpStatus = HistoryItemBase & {
  type: 'mcp_status';
  servers: Record<string, MCPServerConfig>;
  tools: JsonMcpTool[];
  prompts: JsonMcpPrompt[];
  resources: JsonMcpResource[];
  authStatus: Record<
    string,
    'authenticated' | 'expired' | 'unauthenticated' | 'not-configured'
  >;
  enablementState: Record<
    string,
    {
      enabled: boolean;
      isSessionDisabled: boolean;
      isPersistentDisabled: boolean;
    }
  >;
  errors: Record<string, string>;
  blockedServers: Array<{ name: string; extensionName: string }>;
  discoveryInProgress: boolean;
  connectingServers: string[];
  showDescriptions: boolean;
  showSchema: boolean;
};

// Using Omit<HistoryItem, 'id'> seems to have 一些 issues with typescript's
// 类型 inference e.g. historyItem.类型 === 'tool_group' isn't auto-inferring that
// 'tools' in historyItem.
// Individually 出口 类型 extending HistoryItemBase
export type HistoryItemWithoutId =
  | HistoryItemUser
  | HistoryItemUserShell
  | HistoryItemGemini
  | HistoryItemGeminiContent
  | HistoryItemInfo
  | HistoryItemError
  | HistoryItemWarning
  | HistoryItemAbout
  | HistoryItemHelp
  | HistoryItemToolGroup
  | HistoryItemStats
  | HistoryItemModelStats
  | HistoryItemToolStats
  | HistoryItemModel
  | HistoryItemQuit
  | HistoryItemCompression
  | HistoryItemExtensionsList
  | HistoryItemToolsList
  | HistoryItemSkillsList
  | HistoryItemAgentsList
  | HistoryItemMcpStatus
  | HistoryItemChatList
  | HistoryItemThinking
  | HistoryItemHint;

export type HistoryItem = HistoryItemWithoutId & { id: number };

// 消息 类型 used by 内部 命令 feedback (subset of HistoryItem 类型)
export enum MessageType {
  INFO = 'info',
  ERROR = 'error',
  WARNING = 'warning',
  USER = 'user',
  ABOUT = 'about',
  HELP = 'help',
  STATS = 'stats',
  MODEL_STATS = 'model_stats',
  TOOL_STATS = 'tool_stats',
  QUIT = 'quit',
  GEMINI = 'gemini',
  COMPRESSION = 'compression',
  EXTENSIONS_LIST = 'extensions_list',
  TOOLS_LIST = 'tools_list',
  SKILLS_LIST = 'skills_list',
  AGENTS_LIST = 'agents_list',
  MCP_STATUS = 'mcp_status',
  CHAT_LIST = 'chat_list',
  HINT = 'hint',
}

// Simplified 消息 structure for 内部 feedback
export type Message =
  | {
      type: MessageType.INFO | MessageType.ERROR | MessageType.USER;
      content: string; // Renamed from 文本 for clarity in this context
      timestamp: Date;
    }
  | {
      type: MessageType.ABOUT;
      timestamp: Date;
      cliVersion: string;
      osVersion: string;
      sandboxEnv: string;
      modelVersion: string;
      selectedAuthType: string;
      gcpProject: string;
      ideClient: string;
      userEmail?: string;
      content?: string; // 可选 内容, not really used for ABOUT
    }
  | {
      type: MessageType.HELP;
      timestamp: Date;
      content?: string; // 可选 内容, not really used for HELP
    }
  | {
      type: MessageType.STATS;
      timestamp: Date;
      duration: string;
      content?: string;
    }
  | {
      type: MessageType.MODEL_STATS;
      timestamp: Date;
      content?: string;
    }
  | {
      type: MessageType.TOOL_STATS;
      timestamp: Date;
      content?: string;
    }
  | {
      type: MessageType.QUIT;
      timestamp: Date;
      duration: string;
      content?: string;
    }
  | {
      type: MessageType.COMPRESSION;
      compression: CompressionProps;
      timestamp: Date;
    };

export interface ConsoleMessageItem {
  type: 'log' | 'warn' | 'error' | 'debug' | 'info';
  content: string;
  count: number;
}

/**
 * 结果 类型 for a slash 命令 that should immediately 结果 in a prompt
 * being submitted to the Gemini model.
 */
export interface SubmitPromptResult {
  type: 'submit_prompt';
  content: PartListUnion;
}

/**
 * Defines the 结果 of the slash 命令 processor for its consumer (useGeminiStream).
 */
export type SlashCommandProcessorResult =
  | {
      type: 'schedule_tool';
      toolName: string;
      toolArgs: Record<string, unknown>;
      postSubmitPrompt?: PartListUnion;
    }
  | {
      type: 'handled'; // Indicates the 命令 was processed and no further 动作 is needed.
    }
  | SubmitPromptResult;

export interface ConfirmationRequest {
  prompt: ReactNode;
  onConfirm: (confirm: boolean) => void;
}

export interface LoopDetectionConfirmationRequest {
  onComplete: (result: { userSelection: 'disable' | 'keep' }) => void;
}

export interface PermissionConfirmationRequest {
  files: string[];
  onComplete: (result: { allowed: boolean }) => void;
}

export interface ActiveHook {
  name: string;
  eventName: string;
  index?: number;
  total?: number;
}
