/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * 此测试验证我们可以为 MCP 工具提供递归输入模式
 *（在 JSON 中使用 $ref 关键字），并且 GenAI SDK 和 Gemini
 * API 调用都能成功。注意，在
 * https://github.com/googleapis/js-genai/commit/36f6350705ecafc47eaea3f3eecbcc69512edab7#diff-fdde9372aec859322b7c5a5efe467e0ad25a57210c7229724586ee90ea4f5a30
 * 之前，Gemini API 调用会为此类工具失败，因为模式
 * 不是作为 JSON 字符串传递，而是使用 Gemini API 的工具参数
 * 模式对象，该对象具有更严格的类型和递归限制。
 * 如果此测试失败，可能是因为 GenAI SDK 或 Gemini API
 * 对接受的工具参数模式类型变得更加严格。如果发生这种情况：
 * Gemini CLI 以前尝试检测此类工具并主动将它们从 Gemini API 调用中
 * 提供的工具集中移除（作为 FunctionDeclaration 对象）。
 * 恢复该行为可能是合适的，但请注意很难使 GCLI 过滤器
 * 与 Gemini API 限制和行为保持同步。
 */

import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, afterEach, beforeEach } from 'vitest';
import { TestRig } from './test-helper.js';

// 创建一个不需要外部依赖的最小 MCP 服务器
// 这使用 Node.js 内置模块直接实现 MCP 协议
const serverScript = `#!/usr/bin/env node
/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

const readline = require('readline');
const fs = require('fs');

// 调试日志输出到 stderr（仅在 MCP_DEBUG 或 VERBOSE 设置时）
const debugEnabled = process.env['MCP_DEBUG'] === 'true' || process.env['VERBOSE'] === 'true';
function debug(msg) {
  if (debugEnabled) {
    fs.writeSync(2, \`[MCP-DEBUG] \${msg}\\n\`);
  }
}

debug('MCP server starting...');

// 用于 MCP 的简单 JSON-RPC 实现
class SimpleJSONRPC {
  constructor() {
    this.handlers = new Map();
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: false
    });

    this.rl.on('line', (line) => {
      debug(\`Received line: \${line}\`);
      try {
        const message = JSON.parse(line);
        debug(\`Parsed message: \${JSON.stringify(message)}\`);
        this.handleMessage(message);
      } catch (e) {
        debug(\`Parse error: \${e.message}\`);
      }
    });
  }

  send(message) {
    const msgStr = JSON.stringify(message);
    debug(\`Sending message: \${msgStr}\`);
    process.stdout.write(msgStr + '\\n');
  }

  async handleMessage(message) {
    if (message.method && this.handlers.has(message.method)) {
      try {
        const result = await this.handlers.get(message.method)(message.params || {});
        if (message.id !== undefined) {
          this.send({
            jsonrpc: '2.0',
            id: message.id,
            result
          });
        }
      } catch (error) {
        if (message.id !== undefined) {
          this.send({
            jsonrpc: '2.0',
            id: message.id,
            error: {
              code: -32603,
              message: error.message
            }
          });
        }
      }
    } else if (message.id !== undefined) {
      this.send({
        jsonrpc: '2.0',
        id: message.id,
        error: {
          code: -32601,
          message: 'Method not found'
        }
      });
    }
  }

  on(method, handler) {
    this.handlers.set(method, handler);
  }
}

// 创建 MCP 服务器
const rpc = new SimpleJSONRPC();

// 处理初始化
rpc.on('initialize', async (params) => {
  debug('Handling initialize request');
  return {
    protocolVersion: '2024-11-05',
    capabilities: {
      tools: {}
    },
    serverInfo: {
      name: 'cyclic-schema-server',
      version: '1.0.0'
    }
  };
});

// 处理 tools/list
rpc.on('tools/list', async () => {
  debug('Handling tools/list request');
  return {
    tools: [{
      name: 'tool_with_cyclic_schema',
      inputSchema: {
        type: 'object',
        properties: {
          data: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                child: { $ref: '#/properties/data/items' },
              },
            },
          },
        },
      }
    }]
  };
});

// 发送初始化通知
rpc.send({
  jsonrpc: '2.0',
  method: 'initialized'
});
`;

describe('mcp server with cyclic tool schema is detected', () => {
  let rig: TestRig;

  beforeEach(() => {
    rig = new TestRig();
  });

  afterEach(async () => await rig.cleanup());

  it('mcp tool list should include tool with cyclic tool schema', async () => {
    // 使用 MCP 服务器配置设置测试目录
    await rig.setup('cyclic-schema-mcp-server', {
      settings: {
        mcpServers: {
          'cyclic-schema-server': {
            command: 'node',
            args: ['mcp-server.cjs'],
          },
        },
      },
    });

    // 在测试目录中创建服务器脚本
    const testServerPath = join(rig.testDir!, 'mcp-server.cjs');
    writeFileSync(testServerPath, serverScript);

    // 使脚本可执行（虽然使用 'node' 运行应该也能工作）
    if (process.platform !== 'win32') {
      const { chmodSync } = await import('node:fs');
      chmodSync(testServerPath, 0o755);
    }

    const run = await rig.runInteractive();

    await run.type('/mcp list');
    await run.type('\r');

    await run.expectText('tool_with_cyclic_schema');
  });
});
