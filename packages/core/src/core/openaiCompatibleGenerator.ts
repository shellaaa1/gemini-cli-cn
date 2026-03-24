/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 *
 * 国内模型适配器 - 支持 OpenAI 兼容 API
 * 支持的模型：DeepSeek、通义千问、智谱AI、百川、Moonshot 等
 */

import type {
  GenerateContentResponse,
  GenerateContentParameters,
  CountTokensParameters,
  CountTokensResponse,
  EmbedContentParameters,
  EmbedContentResponse,
  Part,
  Content,
} from '@google/genai';
import type { ContentGenerator } from './contentGenerator.js';
import type { Config } from '../config/config.js';
import type { LlmRole } from '../telemetry/llmRole.js';

/**
 * 国内模型提供商配置
 */
export interface ChineseModelProvider {
  name: string;
  baseUrl: string;
  apiKeyEnvVar: string;
  defaultModel: string;
  models: string[];
}

/**
 * 预定义的国内模型提供商
 */
export const CHINESE_MODEL_PROVIDERS: Record<string, ChineseModelProvider> = {
  deepseek: {
    name: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com',
    apiKeyEnvVar: 'DEEPSEEK_API_KEY',
    defaultModel: 'deepseek-chat',
    models: ['deepseek-chat', 'deepseek-coder', 'deepseek-reasoner'],
  },
  qwen: {
    name: '通义千问',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    apiKeyEnvVar: 'DASHSCOPE_API_KEY',
    defaultModel: 'qwen-turbo',
    models: [
      'qwen-turbo',
      'qwen-plus',
      'qwen-max',
      'qwen-max-longcontext',
      'qwen-long',
      'qwen-coder-plus',
      'qwen-coder-turbo',
    ],
  },
  zhipu: {
    name: '智谱AI',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    apiKeyEnvVar: 'ZHIPU_API_KEY',
    defaultModel: 'glm-4',
    models: [
      'glm-4',
      'glm-4-plus',
      'glm-4-air',
      'glm-4-airx',
      'glm-4-flash',
      'glm-4-long',
      'glm-4v-plus',
      'glm-4v-flash',
    ],
  },
  moonshot: {
    name: 'Moonshot',
    baseUrl: 'https://api.moonshot.cn/v1',
    apiKeyEnvVar: 'MOONSHOT_API_KEY',
    defaultModel: 'moonshot-v1-8k',
    models: ['moonshot-v1-8k', 'moonshot-v1-32k', 'moonshot-v1-128k'],
  },
  baichuan: {
    name: '百川',
    baseUrl: 'https://api.baichuan-ai.com/v1',
    apiKeyEnvVar: 'BAICHUAN_API_KEY',
    defaultModel: 'Baichuan4',
    models: ['Baichuan4', 'Baichuan3-Turbo', 'Baichuan2-Turbo'],
  },
  yi: {
    name: '零一万物',
    baseUrl: 'https://api.lingyiwanwu.com/v1',
    apiKeyEnvVar: 'YI_API_KEY',
    defaultModel: 'yi-large',
    models: ['yi-large', 'yi-medium', 'yi-spark', 'yi-large-turbo'],
  },
  minimax: {
    name: 'MiniMax',
    baseUrl: 'https://api.minimax.chat/v1',
    apiKeyEnvVar: 'MINIMAX_API_KEY',
    defaultModel: 'abab6.5s-chat',
    models: ['abab6.5s-chat', 'abab6.5g-chat', 'abab6.5t-chat'],
  },
  siliconflow: {
    name: 'SiliconFlow',
    baseUrl: 'https://api.siliconflow.cn/v1',
    apiKeyEnvVar: 'SILICONFLOW_API_KEY',
    defaultModel: 'Qwen/Qwen2.5-7B-Instruct',
    models: [
      'Qwen/Qwen2.5-7B-Instruct',
      'Qwen/Qwen2.5-72B-Instruct',
      'deepseek-ai/DeepSeek-V2.5',
    ],
  },
};

/**
 * OpenAI 兼容 API 响应格式
 */
interface OpenAIResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: {
      role: string;
      content?: string;
      tool_calls?: Array<{
        id: string;
        type: string;
        function: {
          name: string;
          arguments: string;
        };
      }>;
      reasoning_content?: string;
    };
    finish_reason: string;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

/**
 * OpenAI 兼容 API 流式响应格式
 */
interface OpenAIStreamChunk {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    delta: {
      role?: string;
      content?: string;
      tool_calls?: Array<{
        id?: string;
        type?: string;
        function?: {
          name?: string;
          arguments?: string;
        };
      }>;
      reasoning_content?: string;
    };
    finish_reason: string | null;
  }>;
}

/**
 * 国内模型适配器 - OpenAI 兼容 API
 * 将 Gemini API 调用转换为 OpenAI 兼容格式
 */
export class OpenAICompatibleGenerator implements ContentGenerator {
  userTier?: undefined;
  userTierName?: undefined;
  paidTier?: undefined;

  constructor(
    private readonly apiKey: string,
    private readonly baseUrl: string,
    private readonly defaultModel: string,
    private readonly _config?: Config,
  ) {}

  /**
   * 将 Gemini 消息格式转换为 OpenAI 格式
   */
  private convertToOpenAIMessages(
    contents: Content[],
    systemInstruction?: string | Part | Part[] | Content,
  ): Array<{ role: string; content: string; tool_calls?: unknown[] }> {
    const messages: Array<{ role: string; content: string; tool_calls?: unknown[] }> = [];

    // 添加系统指令
    if (systemInstruction) {
      const systemContent = typeof systemInstruction === 'string'
        ? systemInstruction
        : this.extractTextFromParts(systemInstruction);
      if (systemContent) {
        messages.push({ role: 'system', content: systemContent });
      }
    }

    // 转换对话历史
    for (const content of contents) {
      const role = content.role === 'model' ? 'assistant' : content.role;
      const textParts: string[] = [];
      const toolCalls: Array<{ id: string; type: string; function: { name: string; arguments: string } }> = [];
      const toolResults: Array<{ tool_call_id: string; content: string }> = [];

      for (const part of content.parts || []) {
        if ('text' in part && part.text) {
          textParts.push(part.text);
        } else if ('functionCall' in part && part.functionCall) {
          toolCalls.push({
            id: `call_${part.functionCall.name}_${Date.now()}`,
            type: 'function',
            function: {
              name: part.functionCall.name,
              arguments: JSON.stringify(part.functionCall.args || {}),
            },
          });
        } else if ('functionResponse' in part && part.functionResponse) {
          toolResults.push({
            tool_call_id: part.functionResponse.name,
            content: typeof part.functionResponse.response === 'string'
              ? part.functionResponse.response
              : JSON.stringify(part.functionResponse.response),
          });
        }
      }

      // 处理工具结果
      if (toolResults.length > 0) {
        for (const result of toolResults) {
          messages.push({
            role: 'tool',
            content: result.content,
          } as { role: string; content: string });
        }
      } else if (toolCalls.length > 0) {
        messages.push({
          role: 'assistant',
          content: textParts.join('\n') || '',
          tool_calls: toolCalls,
        });
      } else if (textParts.length > 0) {
        messages.push({
          role: role ?? 'user',
          content: textParts.join('\n'),
        });
      }
    }

    return messages;
  }

  /**
   * 从 Parts 中提取文本
   */
  private extractTextFromParts(parts: Part | Part[] | Content): string {
    if (typeof parts === 'string') return parts;
    
    if ('parts' in parts && Array.isArray(parts.parts)) {
      return parts.parts
        .filter((p): p is { text: string } => 'text' in p)
        .map(p => p.text)
        .join('\n');
    }
    
    if (Array.isArray(parts)) {
      return parts
        .filter((p): p is { text: string } => 'text' in p)
        .map(p => p.text)
        .join('\n');
    }
    
    if ('text' in parts) return parts.text;
    return '';
  }

  /**
   * 将 Gemini 工具定义转换为 OpenAI 格式
   */
  private convertToOpenAITools(
    tools: Array<{ functionDeclarations?: Array<{ name: string; description?: string; parameters?: Record<string, unknown> }> }> | undefined,
  ): Array<{ type: string; function: { name: string; description?: string; parameters?: Record<string, unknown> } }> | undefined {
    if (!tools || tools.length === 0) return undefined;

    const functions: Array<{ type: string; function: { name: string; description?: string; parameters?: Record<string, unknown> } }> = [];

    for (const tool of tools) {
      if (tool.functionDeclarations) {
        for (const fn of tool.functionDeclarations) {
          functions.push({
            type: 'function',
            function: {
              name: fn.name,
              description: fn.description,
              parameters: fn.parameters,
            },
          });
        }
      }
    }

    return functions.length > 0 ? functions : undefined;
  }

  /**
   * 调用 OpenAI 兼容 API
   */
  private async callOpenAIAPI(
    messages: Array<{ role: string; content: string; tool_calls?: unknown[] }>,
    model: string,
    options: {
      tools?: Array<{ type: string; function: { name: string; description?: string; parameters?: Record<string, unknown> } }>;
      temperature?: number;
      maxTokens?: number;
      stream?: boolean;
    } = {},
  ): Promise<Response> {
    const body: Record<string, unknown> = {
      model,
      messages,
      temperature: options.temperature ?? 0.7,
      stream: options.stream ?? false,
    };

    if (options.tools) {
      body['tools'] = options.tools;
    }

    if (options.maxTokens) {
      body['max_tokens'] = options.maxTokens;
    }

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API 请求失败 (${response.status}): ${error}`);
    }

    return response;
  }

  /**
   * 将 OpenAI 响应转换为 Gemini 格式
   */
  private convertToGeminiResponse(data: OpenAIResponse): GenerateContentResponse {
    const choice = data.choices?.[0];
    const message = choice?.message;
    const usage = data.usage;

    const parts: Part[] = [];

    // 处理文本内容
    if (message?.content) {
      parts.push({ text: message.content });
    }

    // 处理工具调用
    if (message?.tool_calls && message.tool_calls.length > 0) {
      for (const toolCall of message.tool_calls) {
        parts.push({
          functionCall: {
            name: toolCall.function.name,
            args: JSON.parse(toolCall.function.arguments),
          },
        });
      }
    }

    // 处理推理内容（DeepSeek Reasoner）
    if (message?.reasoning_content) {
      parts.unshift({ text: `[推理过程]\n${message.reasoning_content}\n\n[回答]` });
    }

    const response: GenerateContentResponse = {
      candidates: [
        {
          content: {
            parts,
            role: 'model',
          },
          finishReason: this.mapFinishReason(choice?.finish_reason),
        },
      ],
    };

    // 添加使用统计
    if (usage) {
      response.usageMetadata = {
        promptTokenCount: usage.prompt_tokens,
        candidatesTokenCount: usage.completion_tokens,
        totalTokenCount: usage.total_tokens,
      };
    }

    return response;
  }

  /**
   * 映射结束原因
   */
  private mapFinishReason(reason?: string): string {
    switch (reason) {
      case 'stop':
        return 'STOP';
      case 'length':
        return 'MAX_TOKENS';
      case 'tool_calls':
        return 'STOP';
      case 'content_filter':
        return 'SAFETY';
      default:
        return 'STOP';
    }
  }

  /**
   * 生成内容（非流式）
   */
  async generateContent(
    request: GenerateContentParameters,
    _userPromptId: string,
    _role: LlmRole,
  ): Promise<GenerateContentResponse> {
    const model = request.model || this.defaultModel;
    const contents = Array.isArray(request.contents) ? request.contents : [request.contents];
    
    const messages = this.convertToOpenAIMessages(
      contents.filter((c): c is Content => 'role' in c),
      request.systemInstruction,
    );

    const tools = this.convertToOpenAITools(request.tools);

    const response = await this.callOpenAIAPI(messages, model, {
      tools,
      temperature: request.generationConfig?.temperature,
      maxTokens: request.generationConfig?.maxOutputTokens,
    });

    const data = await response.json() as OpenAIResponse;
    return this.convertToGeminiResponse(data);
  }

  /**
   * 生成内容（流式）
   */
  async generateContentStream(
    request: GenerateContentParameters,
    _userPromptId: string,
    _role: LlmRole,
  ): Promise<AsyncGenerator<GenerateContentResponse>> {
    const model = request.model || this.defaultModel;
    const contents = Array.isArray(request.contents) ? request.contents : [request.contents];
    
    const messages = this.convertToOpenAIMessages(
      contents.filter((c): c is Content => 'role' in c),
      request.systemInstruction,
    );

    const tools = this.convertToOpenAITools(request.tools);

    const response = await this.callOpenAIAPI(messages, model, {
      tools,
      temperature: request.generationConfig?.temperature,
      maxTokens: request.generationConfig?.maxOutputTokens,
      stream: true,
    });

    return this.processStreamResponse(response);
  }

  /**
   * 处理流式响应
   */
  private async *processStreamResponse(response: Response): AsyncGenerator<GenerateContentResponse> {
    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('无法获取响应流');
    }

    const decoder = new TextDecoder();
    let buffer = '';
    let currentToolCalls: Map<number, { id: string; name: string; arguments: string }> = new Map();

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;

            try {
              const chunk = JSON.parse(data) as OpenAIStreamChunk;
              const choice = chunk.choices?.[0];
              if (!choice) continue;

              const delta = choice.delta;
              const parts: Part[] = [];

              // 处理文本内容
              if (delta.content) {
                parts.push({ text: delta.content });
              }

              // 处理推理内容
              if (delta.reasoning_content) {
                parts.push({ text: `[推理] ${delta.reasoning_content}` });
              }

              // 处理工具调用
              if (delta.tool_calls) {
                for (const toolCallDelta of delta.tool_calls) {
                  const index = toolCallDelta.id ? 0 : 0; // 简化处理
                  
                  if (toolCallDelta.id) {
                    currentToolCalls.set(index, {
                      id: toolCallDelta.id,
                      name: toolCallDelta.function?.name || '',
                      arguments: toolCallDelta.function?.arguments || '',
                    });
                  } else if (toolCallDelta.function?.arguments) {
                    const existing = currentToolCalls.get(index);
                    if (existing) {
                      existing.arguments += toolCallDelta.function.arguments;
                    }
                  }
                }
              }

              // 当有完成标记时，输出完整的工具调用
              if (choice.finish_reason === 'tool_calls' && currentToolCalls.size > 0) {
                for (const toolCall of currentToolCalls.values()) {
                  parts.push({
                    functionCall: {
                      name: toolCall.name,
                      args: JSON.parse(toolCall.arguments),
                    },
                  });
                }
                currentToolCalls.clear();
              }

              if (parts.length > 0) {
                yield {
                  candidates: [
                    {
                      content: {
                        parts,
                        role: 'model',
                      },
                      finishReason: choice.finish_reason ? this.mapFinishReason(choice.finish_reason) : undefined,
                    },
                  ],
                };
              }
            } catch {
              // 忽略解析错误
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  /**
   * 计算令牌数量（估算）
   */
  async countTokens(
    request: CountTokensParameters,
    _userPromptId: string,
    _role: LlmRole,
  ): Promise<CountTokensResponse> {
    // 简单估算：平均每 4 个字符约 1 个 token
    let totalChars = 0;

    const contents = Array.isArray(request.contents) ? request.contents : [request.contents];
    for (const content of contents) {
      if ('parts' in content && Array.isArray(content.parts)) {
        for (const part of content.parts) {
          if ('text' in part && part.text) {
            totalChars += part.text.length;
          }
        }
      }
    }

    if (request.systemInstruction) {
      if (typeof request.systemInstruction === 'string') {
        totalChars += request.systemInstruction.length;
      } else if ('parts' in request.systemInstruction) {
        for (const part of request.systemInstruction.parts) {
          if ('text' in part && part.text) {
            totalChars += part.text.length;
          }
        }
      }
    }

    return {
      totalTokens: Math.ceil(totalChars / 4),
    };
  }

  /**
   * 嵌入内容
   */
  async embedContent(
    request: EmbedContentParameters,
    _userPromptId: string,
    _role: LlmRole,
  ): Promise<EmbedContentResponse> {
    const model = request.model || `${this.defaultModel}-embedding`;
    
    const texts: string[] = [];
    const contents = Array.isArray(request.content) ? request.content : [request.content];
    
    for (const content of contents) {
      if ('parts' in content && Array.isArray(content.parts)) {
        for (const part of content.parts) {
          if ('text' in part && part.text) {
            texts.push(part.text);
          }
        }
      } else if ('text' in content) {
        texts.push(content.text as string);
      }
    }

    const response = await fetch(`${this.baseUrl}/embeddings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model,
        input: texts,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`嵌入请求失败 (${response.status}): ${error}`);
    }

    const data = await response.json() as { data: Array<{ embedding: number[] }> };
    
    return {
      embeddings: data.data.map((item, index) => ({
        values: item.embedding,
        index,
      })),
    };
  }
}