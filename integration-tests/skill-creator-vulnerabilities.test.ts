/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestRig } from './test-helper.js';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { execSync, spawnSync } from 'node:child_process';

describe('skill-creator scripts security and bug fixes', () => {
  let rig: TestRig;
  const initScript = path.resolve(
    'packages/core/src/skills/builtin/skill-creator/scripts/init_skill.cjs',
  );
  const validateScript = path.resolve(
    'packages/core/src/skills/builtin/skill-creator/scripts/validate_skill.cjs',
  );
  const packageScript = path.resolve(
    'packages/core/src/skills/builtin/skill-creator/scripts/package_skill.cjs',
  );

  beforeEach(() => {
    rig = new TestRig();
  });

  afterEach(async () => {
    await rig.cleanup();
  });

  it('should prevent command injection in package_skill.cjs', async () => {
    await rig.setup('skill-creator command injection');
    const tempDir = rig.testDir!;

    // 创建一个测试技能
    const skillName = 'injection-test';
    execSync(`node "${initScript}" ${skillName} --path "${tempDir}"`);
    const skillDir = path.join(tempDir, skillName);

    // 带有命令注入的恶意输出文件名
    const maliciousFilename = '"; touch injection_success; #';

    // 尝试使用恶意文件名打包
    // 我们期望这会失败，或者至少不会创建 'injection_success' 文件
    spawnSync('node', [packageScript, skillDir, tempDir, maliciousFilename], {
      cwd: tempDir,
    });

    const injectionFile = path.join(tempDir, 'injection_success');
    expect(fs.existsSync(injectionFile)).toBe(false);
  });

  it('should prevent path traversal in init_skill.cjs', async () => {
    await rig.setup('skill-creator init path traversal');
    const tempDir = rig.testDir!;

    const maliciousName = '../traversal-success';

    const result = spawnSync(
      'node',
      [initScript, maliciousName, '--path', tempDir],
      {
        encoding: 'utf8',
      },
    );

    expect(result.stderr).toContain(
      'Error: Skill name cannot contain path separators',
    );
    const traversalDir = path.join(path.dirname(tempDir), 'traversal-success');
    expect(fs.existsSync(traversalDir)).toBe(false);
  });

  it('should prevent path traversal in validate_skill.cjs', async () => {
    await rig.setup('skill-creator validate path traversal');

    const maliciousPath = '../../../../etc/passwd';
    const result = spawnSync('node', [validateScript, maliciousPath], {
      encoding: 'utf8',
    });

    expect(result.stderr).toContain('Error: Path traversal detected');
  });

  it('should not crash on empty description in validate_skill.cjs', async () => {
    await rig.setup('skill-creator regex crash');
    const tempDir = rig.testDir!;
    const skillName = 'empty-desc-skill';

    execSync(`node "${initScript}" ${skillName} --path "${tempDir}"`);
    const skillDir = path.join(tempDir, skillName);
    const skillMd = path.join(skillDir, 'SKILL.md');

    // 设置一个空的带引号的描述
    let content = fs.readFileSync(skillMd, 'utf8');
    content = content.replace(/^description: .+$/m, 'description: ""');
    fs.writeFileSync(skillMd, content);

    const result = spawnSync('node', [validateScript, skillDir], {
      encoding: 'utf8',
    });

    // 它可能仍然会验证失败（例如 TODO），但不应该因堆栈跟踪而崩溃
    expect(result.status).not.toBe(null);
    expect(result.stderr).not.toContain(
      "TypeError: Cannot read properties of undefined (reading 'trim')",
    );
  });
});
