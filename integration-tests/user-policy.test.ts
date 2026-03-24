/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { join } from 'node:path';
import { TestRig, GEMINI_DIR } from './test-helper.js';
import fs from 'node:fs';

describe('User Policy Regression Repro', () => {
  let rig: TestRig;

  beforeEach(() => {
    rig = new TestRig();
  });

  afterEach(async () => {
    if (rig) {
      await rig.cleanup();
    }
  });

  it('should respect policies in ~/.gemini/policies/allowed-tools.toml', async () => {
    rig.setup('user-policy-test', {
      fakeResponsesPath: join(import.meta.dirname, 'user-policy.responses'),
    });

    // 创建 ~/.gemini/policies/allowed-tools.toml
    const userPoliciesDir = join(rig.homeDir!, GEMINI_DIR, 'policies');
    fs.mkdirSync(userPoliciesDir, { recursive: true });
    fs.writeFileSync(
      join(userPoliciesDir, 'allowed-tools.toml'),
      `
[[rule]]
toolName = "run_shell_command"
commandPrefix = "ls -F"
decision = "allow"
priority = 100
      `,
    );

    // 运行 gemini 并使用触发 ls -F 的提示词
    // 在无头模式下 approvalMode: 'default' 会在遇到 ASK_USER 时拒绝
    const result = await rig.run({
      args: ['-p', 'Run ls -F', '--model', 'gemini-3.1-pro-preview'],
      approvalMode: 'default',
    });

    expect(result).toContain('I ran ls -F');
    expect(result).not.toContain('Tool execution denied by policy');
    expect(result).not.toContain('Tool "run_shell_command" not found');

    const toolLogs = rig.readToolLogs();
    const lsLog = toolLogs.find(
      (l) =>
        l.toolRequest.name === 'run_shell_command' &&
        l.toolRequest.args.includes('ls -F'),
    );
    expect(lsLog).toBeDefined();
    expect(lsLog?.toolRequest.success).toBe(true);
  });

  it('should FAIL if policy is not present (sanity check)', async () => {
    rig.setup('user-policy-sanity-check', {
      fakeResponsesPath: join(import.meta.dirname, 'user-policy.responses'),
    });

    // 在此处不要创建策略文件

    // 运行 gemini 并使用触发 ls -F 的提示词
    const result = await rig.run({
      args: ['-p', 'Run ls -F', '--model', 'gemini-3.1-pro-preview'],
      approvalMode: 'default',
    });

    // 在非交互模式下，应该被拒绝
    expect(result).toContain('Tool "run_shell_command" not found');
  });
});
