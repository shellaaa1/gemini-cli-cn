/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * 此测试验证 MCP（模型上下文协议）服务器集成。
 * 它使用一个不需要外部依赖的最小 MCP 服务器实现，
 * 使其兼容 Docker 沙箱模式。
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  TestRig,
  poll,
  assertModelHasOutput,
  checkModelOutputContent,
} from './test-helper.js';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';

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
      name: 'addition-server',
      version: '1.0.0'
    }
  };
});

// 处理 tools/list
rpc.on('tools/list', async () => {
  debug('Handling tools/list request');
  return {
    tools: [{
      name: 'add',
      description: 'Add two numbers',
      inputSchema: {
        type: 'object',
        properties: {
          a: { type: 'number', description: 'First number' },
          b: { type: 'number', description: 'Second number' }
        },
        required: ['a', 'b']
      }
    }]
  };
});

// 处理 tools/call
rpc.on('tools/call', async (params) => {
  debug(\`Handling tools/call request for tool: \${params.name}\`);
  if (params.name === 'add') {
    const { a, b } = params.arguments;
    return {
      content: [{
        type: 'text',
        text: String(a + b)
      }]
    };
  }
  throw new Error('Unknown tool: ' + params.name);
});

// 发送初始化通知
rpc.send({
  jsonrpc: '2.0',
  method: 'initialized'
});
`;

describe.skip('simple-mcp-server', () => {
  let rig: TestRig;

  beforeEach(() => {
    rig = new TestRig();
  });

  afterEach(async () => await rig.cleanup());

  it('should add two numbers', async () => {
    // 使用 MCP 服务器配置设置测试目录
    await rig.setup('simple-mcp-server', {
      settings: {
        mcpServers: {
          'addition-server': {
            command: 'node',
            args: ['mcp-server.cjs'],
          },
        },
        tools: { core: [] },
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

    // 轮询脚本最多 5 秒
    const { accessSync, constants } = await import('node:fs');
    const isReady = await poll(
      () => {
        try {
          accessSync(testServerPath, constants.F_OK);
          return true;
        } catch {
          return false;
        }
      },
      5000, // Max wait 5 seconds
      100, // Poll every 100ms
    );

    if (!isReady) {
      throw new Error('MCP server script was not ready in time.');
    }

    // 测试目录已在 before 钩子中设置
    // 只需运行命令 - MCP 服务器配置在 settings.json 中
    const output = await rig.run({
      args: 'Use the `add` tool to calculate 5+10 and output only the resulting number.',
    });

    const foundToolCall = await rig.waitForToolCall('add');

    expect(foundToolCall, 'Expected to find an add tool call').toBeTruthy();

    assertModelHasOutput(output);
    checkModelOutputContent(output, {
      expectedContent: '15',
      testName: 'MCP server test',
    });
    expect(
      output.includes('15'),
      'Expected output to contain the sum (15)',
    ).toBeTruthy();
  });
});
