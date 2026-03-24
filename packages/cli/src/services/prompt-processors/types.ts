/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CommandContext } from '../../ui/commands/types.js';
import type { PartUnion } from '@google/genai';

/**
 * Defines the 输入/输出 类型 for prompt processors.
 */
export type PromptPipelineContent = PartUnion[];

/**
 * Defines 该接口 for a prompt processor, a 模块 that can 转换
 * a prompt 字符串 before it is sent to the model. Processors are chained
 * together to 创建 a 处理中 pipeline.
 */
export interface IPromptProcessor {
  /**
   * Processes a prompt input (which may contain text and multi-modal parts),
   * applying a specific transformation as part of a pipeline.
   *
   * @param prompt The current state of the prompt string. This may have been
   *   modified by previous processors in the pipeline.
   * @param context The full command context, providing access to invocation
   *   details (like `context.invocation.raw` and `context.invocation.args`),
   *   application services, and UI handlers.
   * @returns A promise that resolves to the transformed prompt string, which
   *   will be passed to the next processor or, if it's the last one, sent to the model.
   */
  process(
    prompt: PromptPipelineContent,
    context: CommandContext,
  ): Promise<PromptPipelineContent>;
}

/**
 * The placeholder 字符串 for shorthand 参数 injection in 自定义 命令.
 * When used outside of !{...}, 参数 are injected raw.
 * When used inside !{...}, 参数 are Shell-escaped.
 */
export const SHORTHAND_ARGS_PLACEHOLDER = '{{args}}';

/**
 * The trigger 字符串 for Shell 命令 injection in 自定义 命令.
 */
export const SHELL_INJECTION_TRIGGER = '!{';

/**
 * The trigger 字符串 for at 文件 injection in 自定义 命令.
 */
export const AT_FILE_INJECTION_TRIGGER = '@{';
