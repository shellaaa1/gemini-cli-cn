/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestRig } from './test-helper.js';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe('resume-repro', () => {
  let rig: TestRig;

  beforeEach(() => {
    rig = new TestRig();
  });

  afterEach(async () => await rig.cleanup());

  it('should be able to resume a session without "Storage must be initialized before use"', async () => {
    const responsesPath = path.join(__dirname, 'resume_repro.responses');
    await rig.setup('should be able to resume a session', {
      fakeResponsesPath: responsesPath,
    });

    // 1. 首次运行以创建会话
    await rig.run({
      args: 'hello',
    });

    // 2. 使用 --resume latest 进行第二次运行
    // 这不应该因 "Storage must be initialized before use" 而失败
    const result = await rig.run({
      args: ['--resume', 'latest', 'continue'],
    });

    expect(result).toContain('Session started');
  });
});
