/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ModelSlashCommandEvent,
  logModelSlashCommand,
  getCustomModelService,
  type CustomModelConfig,
} from '@google/gemini-cli-core';
import {
  type CommandContext,
  CommandKind,
  type SlashCommand,
} from './types.js';
import { MessageType } from '../types.js';

const setModelCommand: SlashCommand = {
  name: 'set',
  description:
    '设置使用的模型。用法: /model set <模型名称> [--persist]',
  kind: CommandKind.BUILT_IN,
  autoExecute: false,
  action: async (context: CommandContext, args: string) => {
    const parts = args.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) {
      context.ui.addItem({
        type: MessageType.ERROR,
        text: '用法: /model set <模型名称> [--persist]',
      });
      return;
    }

    const modelName = parts[0];
    const persist = parts.includes('--persist');

    if (context.services.agentContext?.config) {
      context.services.agentContext.config.setModel(modelName, !persist);
      const event = new ModelSlashCommandEvent(modelName);
      logModelSlashCommand(context.services.agentContext.config, event);

      context.ui.addItem({
        type: MessageType.INFO,
        text: `模型已设置为 ${modelName}${persist ? ' (已持久化)' : ''}`,
      });
    }
  },
};

const manageModelCommand: SlashCommand = {
  name: 'manage',
  description: '打开模型配置对话框',
  kind: CommandKind.BUILT_IN,
  autoExecute: true,
  action: async (context: CommandContext) => {
    if (context.services.agentContext?.config) {
      await context.services.agentContext.config.refreshUserQuota();
    }
    return {
      type: 'dialog',
      dialog: 'model',
    };
  },
};

/**
 * 添加自定义模型命令
 * 用法: /model add <名称> <baseUrl> <apiKey> [默认模型]
 * 或: /model add <baseUrl> <apiKey> [默认模型] (自动生成名称)
 */
const addModelCommand: SlashCommand = {
  name: 'add',
  description:
    '添加自定义 OpenAI 兼容模型。用法: /model add <baseUrl> <apiKey> [模型名] 或 /model add <名称> <baseUrl> <apiKey> [模型名]',
  kind: CommandKind.BUILT_IN,
  autoExecute: false,
  action: async (context: CommandContext, args: string) => {
    const parts = args.trim().split(/\s+/).filter(Boolean);

    if (parts.length < 2) {
      context.ui.addItem({
        type: MessageType.ERROR,
        text: `用法:
  /model add <baseUrl> <apiKey> [模型名]           - 快速添加（自动命名）
  /model add <名称> <baseUrl> <apiKey> [模型名]    - 指定名称添加

示例:
  /model add https://api.deepseek.com sk-xxx deepseek-chat
  /model add my-deepseek https://api.deepseek.com sk-xxx deepseek-chat`,
      });
      return;
    }

    try {
      const service = getCustomModelService();
      let config: CustomModelConfig;

      // 判断参数格式
      if (parts[0].startsWith('http://') || parts[0].startsWith('https://')) {
        // 格式: add <baseUrl> <apiKey> [模型名]
        const baseUrl = parts[0];
        const apiKey = parts[1];
        const defaultModel = parts[2] || '';
        config = await service.quickAdd(baseUrl, apiKey, defaultModel);
      } else {
        // 格式: add <名称> <baseUrl> <apiKey> [模型名]
        const name = parts[0];
        const baseUrl = parts[1];
        const apiKey = parts[2];
        const defaultModel = parts[3] || '';

        if (!baseUrl.startsWith('http')) {
          context.ui.addItem({
            type: MessageType.ERROR,
            text: 'baseUrl 必须以 http:// 或 https:// 开头',
          });
          return;
        }

        config = await service.addModel({
          name,
          baseUrl,
          apiKey,
          defaultModel,
        });
      }

      context.ui.addItem({
        type: MessageType.INFO,
        text: `✅ 自定义模型已添加:
  名称: ${config.name}
  地址: ${config.baseUrl}
  默认模型: ${config.defaultModel || '(未指定)'}

使用方法:
  设置 API Key: export CHINESE_LLM_API_KEY="${config.apiKey.substring(0, 8)}..."
  切换模型: /model set ${config.name}
  或直接使用: gemini -m ${config.defaultModel || config.name}`,
      });
    } catch (error) {
      context.ui.addItem({
        type: MessageType.ERROR,
        text: `添加模型失败: ${(error as Error).message}`,
      });
    }
  },
};

/**
 * 列出自定义模型命令
 */
const listModelCommand: SlashCommand = {
  name: 'list',
  description: '列出所有自定义模型',
  kind: CommandKind.BUILT_IN,
  autoExecute: true,
  action: async (context: CommandContext) => {
    try {
      const service = getCustomModelService();
      const models = await service.listModels();
      const defaultModel = await service.getDefaultModel();

      if (models.length === 0) {
        context.ui.addItem({
          type: MessageType.INFO,
          text: `暂无自定义模型。

添加自定义模型:
  /model add https://api.deepseek.com your-api-key deepseek-chat
  /model add my-model https://api.example.com your-api-key model-name

支持的提供商:
  • DeepSeek - api.deepseek.com
  • 通义千问 - dashscope.aliyuncs.com
  • 智谱AI - open.bigmodel.cn
  • Moonshot - api.moonshot.cn
  • 百川 - api.baichuan-ai.com
  • 零一万物 - api.lingyiwanwu.com
  • MiniMax - api.minimax.chat
  • SiliconFlow - api.siliconflow.cn`,
        });
        return;
      }

      let text = '📋 自定义模型列表:\n\n';
      for (const model of models) {
        const isDefault = model.name === defaultModel?.name;
        text += `${isDefault ? '⭐ ' : '  '}**${model.name}**\n`;
        text += `    地址: ${model.baseUrl}\n`;
        text += `    默认模型: ${model.defaultModel || '(未指定)'}\n`;
        if (model.displayName) {
          text += `    显示名: ${model.displayName}\n`;
        }
        text += `    创建时间: ${new Date(model.createdAt).toLocaleString()}\n\n`;
      }
      text += `\n配置文件: ${service.getConfigPath()}`;

      context.ui.addItem({
        type: MessageType.INFO,
        text,
      });
    } catch (error) {
      context.ui.addItem({
        type: MessageType.ERROR,
        text: `获取模型列表失败: ${(error as Error).message}`,
      });
    }
  },
};

/**
 * 删除自定义模型命令
 */
const removeModelCommand: SlashCommand = {
  name: 'remove',
  description: '删除自定义模型。用法: /model remove <名称>',
  kind: CommandKind.BUILT_IN,
  autoExecute: false,
  action: async (context: CommandContext, args: string) => {
    const name = args.trim();

    if (!name) {
      context.ui.addItem({
        type: MessageType.ERROR,
        text: '用法: /model remove <模型名称>',
      });
      return;
    }

    try {
      const service = getCustomModelService();
      const removed = await service.removeModel(name);

      if (removed) {
        context.ui.addItem({
          type: MessageType.INFO,
          text: `✅ 模型 "${name}" 已删除`,
        });
      } else {
        context.ui.addItem({
          type: MessageType.ERROR,
          text: `模型 "${name}" 不存在`,
        });
      }
    } catch (error) {
      context.ui.addItem({
        type: MessageType.ERROR,
        text: `删除模型失败: ${(error as Error).message}`,
      });
    }
  },
};

/**
 * 设置默认自定义模型命令
 */
const defaultModelCommand: SlashCommand = {
  name: 'default',
  description: '设置默认自定义模型。用法: /model default <名称>',
  kind: CommandKind.BUILT_IN,
  autoExecute: false,
  action: async (context: CommandContext, args: string) => {
    const name = args.trim();

    if (!name) {
      context.ui.addItem({
        type: MessageType.ERROR,
        text: '用法: /model default <模型名称>',
      });
      return;
    }

    try {
      const service = getCustomModelService();
      const success = await service.setDefaultModel(name);

      if (success) {
        context.ui.addItem({
          type: MessageType.INFO,
          text: `✅ 已将 "${name}" 设为默认模型`,
        });
      } else {
        context.ui.addItem({
          type: MessageType.ERROR,
          text: `模型 "${name}" 不存在`,
        });
      }
    } catch (error) {
      context.ui.addItem({
        type: MessageType.ERROR,
        text: `设置默认模型失败: ${(error as Error).message}`,
      });
    }
  },
};

export const modelCommand: SlashCommand = {
  name: 'model',
  description: '管理模型配置',
  kind: CommandKind.BUILT_IN,
  autoExecute: false,
  subCommands: [
    manageModelCommand,
    setModelCommand,
    addModelCommand,
    listModelCommand,
    removeModelCommand,
    defaultModelCommand,
  ],
  action: async (context: CommandContext, args: string) =>
    manageModelCommand.action!(context, args),
};
