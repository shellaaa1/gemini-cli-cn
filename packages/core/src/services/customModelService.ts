/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 *
 * 自定义模型配置服务
 * 支持添加、删除、列出自定义 OpenAI 兼容模型
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { homedir } from '../utils/paths.js';

/**
 * 自定义模型配置
 */
export interface CustomModelConfig {
  /** 模型名称（用于 -m 参数） */
  name: string;
  /** API 基础地址 */
  baseUrl: string;
  /** API Key */
  apiKey: string;
  /** 默认模型 ID */
  defaultModel: string;
  /** 显示名称 */
  displayName?: string;
  /** 描述 */
  description?: string;
  /** 创建时间 */
  createdAt: string;
  /** 是否为默认 */
  isDefault?: boolean;
}

/**
 * 自定义模型配置文件结构
 */
interface CustomModelsFile {
  version: number;
  models: CustomModelConfig[];
  defaultModel?: string;
}

const CUSTOM_MODELS_FILENAME = 'custom-models.json';
const CURRENT_VERSION = 1;

/**
 * 自定义模型配置服务
 */
export class CustomModelService {
  private configPath: string;
  private config: CustomModelsFile | null = null;

  constructor(configDir?: string) {
    const baseDir = configDir || path.join(homedir(), '.gemini');
    this.configPath = path.join(baseDir, CUSTOM_MODELS_FILENAME);
  }

  /**
   * 加载配置
   */
  private async loadConfig(): Promise<CustomModelsFile> {
    if (this.config) {
      return this.config;
    }

    try {
      const content = await fs.promises.readFile(this.configPath, 'utf8');
      const data = JSON.parse(content) as CustomModelsFile;
      this.config = data;
      return data;
    } catch (error) {
      // 文件不存在，返回空配置
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        this.config = { version: CURRENT_VERSION, models: [] };
        return this.config;
      }
      throw error;
    }
  }

  /**
   * 保存配置
   */
  private async saveConfig(config: CustomModelsFile): Promise<void> {
    // 确保目录存在
    const dir = path.dirname(this.configPath);
    await fs.promises.mkdir(dir, { recursive: true });

    await fs.promises.writeFile(
      this.configPath,
      JSON.stringify(config, null, 2),
      'utf8',
    );
    this.config = config;
  }

  /**
   * 添加自定义模型
   */
  async addModel(config: Omit<CustomModelConfig, 'createdAt'>): Promise<CustomModelConfig> {
    const fullConfig = await this.loadConfig();

    // 检查是否已存在
    const existingIndex = fullConfig.models.findIndex(m => m.name === config.name);
    const newModel: CustomModelConfig = {
      ...config,
      createdAt: new Date().toISOString(),
    };

    if (existingIndex >= 0) {
      // 更新现有配置
      fullConfig.models[existingIndex] = newModel;
    } else {
      // 添加新配置
      fullConfig.models.push(newModel);
    }

    // 如果是第一个模型或标记为默认，设置为默认
    if (fullConfig.models.length === 1 || config.isDefault) {
      fullConfig.defaultModel = config.name;
    }

    await this.saveConfig(fullConfig);
    return newModel;
  }

  /**
   * 删除自定义模型
   */
  async removeModel(name: string): Promise<boolean> {
    const fullConfig = await this.loadConfig();
    const index = fullConfig.models.findIndex(m => m.name === name);

    if (index < 0) {
      return false;
    }

    fullConfig.models.splice(index, 1);

    // 如果删除的是默认模型，重新选择
    if (fullConfig.defaultModel === name) {
      fullConfig.defaultModel = fullConfig.models[0]?.name;
    }

    await this.saveConfig(fullConfig);
    return true;
  }

  /**
   * 获取自定义模型
   */
  async getModel(name: string): Promise<CustomModelConfig | undefined> {
    const fullConfig = await this.loadConfig();
    return fullConfig.models.find(m => m.name === name);
  }

  /**
   * 列出所有自定义模型
   */
  async listModels(): Promise<CustomModelConfig[]> {
    const fullConfig = await this.loadConfig();
    return [...fullConfig.models];
  }

  /**
   * 设置默认模型
   */
  async setDefaultModel(name: string): Promise<boolean> {
    const fullConfig = await this.loadConfig();
    const model = fullConfig.models.find(m => m.name === name);

    if (!model) {
      return false;
    }

    fullConfig.defaultModel = name;
    await this.saveConfig(fullConfig);
    return true;
  }

  /**
   * 获取默认模型
   */
  async getDefaultModel(): Promise<CustomModelConfig | undefined> {
    const fullConfig = await this.loadConfig();
    if (!fullConfig.defaultModel) {
      return fullConfig.models[0];
    }
    return fullConfig.models.find(m => m.name === fullConfig.defaultModel);
  }

  /**
   * 检查模型是否存在
   */
  async hasModel(name: string): Promise<boolean> {
    const fullConfig = await this.loadConfig();
    return fullConfig.models.some(m => m.name === name);
  }

  /**
   * 快速添加 OpenAI 兼容模型
   * 只需要提供 baseUrl、apiKey 和模型名称
   */
  async quickAdd(
    baseUrl: string,
    apiKey: string,
    modelName?: string,
  ): Promise<CustomModelConfig> {
    // 从 baseUrl 提取提供商名称作为默认名称
    const url = new URL(baseUrl);
    const hostParts = url.hostname.split('.');
    const providerName = hostParts.length > 1 ? hostParts[hostParts.length - 2] : hostParts[0];

    // 生成唯一名称
    const baseName = providerName.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const fullConfig = await this.loadConfig();
    let name = baseName;
    let counter = 1;

    while (fullConfig.models.some(m => m.name === name)) {
      name = `${baseName}-${counter}`;
      counter++;
    }

    return this.addModel({
      name,
      baseUrl,
      apiKey,
      defaultModel: modelName || '',
      displayName: providerName,
      description: `自定义模型 - ${baseUrl}`,
    });
  }

  /**
   * 获取配置文件路径
   */
  getConfigPath(): string {
    return this.configPath;
  }

  /**
   * 导出配置（隐藏 API Key）
   */
  async exportConfig(): Promise<string> {
    const fullConfig = await this.loadConfig();
    const sanitized = {
      ...fullConfig,
      models: fullConfig.models.map(m => ({
        ...m,
        apiKey: m.apiKey ? '***' : '',
      })),
    };
    return JSON.stringify(sanitized, null, 2);
  }
}

// 单例实例
let instance: CustomModelService | null = null;

/**
 * 获取自定义模型服务单例
 */
export function getCustomModelService(): CustomModelService {
  if (!instance) {
    instance = new CustomModelService();
  }
  return instance;
}
