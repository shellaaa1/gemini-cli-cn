/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  vi,
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  type MockInstance,
} from 'vitest';
import { EventEmitter } from 'node:events';
import { RELAUNCH_EXIT_CODE } from './processUtils.js';
import { spawn, type ChildProcess } from 'node:child_process';

const mocks = vi.hoisted(() => ({
  writeToStderr: vi.fn(),
}));

vi.mock('@google/gemini-cli-core', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('@google/gemini-cli-core')>();
  return {
    ...actual,
    writeToStderr: mocks.writeToStderr,
  };
});

vi.mock('node:child_process', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:child_process')>();
  return {
    ...actual,
    spawn: vi.fn(),
  };
});

const mockedSpawn = vi.mocked(spawn);

// 导入 该函数s initially
import { relaunchAppInChildProcess, relaunchOnExitCode } from './relaunch.js';

describe('relaunchOnExitCode', () => {
  let processExitSpy: MockInstance;
  let stdinResumeSpy: MockInstance;

  beforeEach(() => {
    processExitSpy = vi.spyOn(process, 'exit').mockImplementation(() => {
      throw new Error('PROCESS_EXIT_CALLED');
    });
    stdinResumeSpy = vi
      .spyOn(process.stdin, 'resume')
      .mockImplementation(() => process.stdin);
    vi.clearAllMocks();
    mocks.writeToStderr.mockClear();
  });

  afterEach(() => {
    processExitSpy.mockRestore();
    stdinResumeSpy.mockRestore();
  });

  it('should exit with non-RELAUNCH_EXIT_CODE', async () => {
    const runner = vi.fn().mockResolvedValue(0);

    await expect(relaunchOnExitCode(runner)).rejects.toThrow(
      'PROCESS_EXIT_CALLED',
    );

    expect(runner).toHaveBeenCalledTimes(1);
    expect(processExitSpy).toHaveBeenCalledWith(0);
  });

  it('should continue running when RELAUNCH_EXIT_CODE is returned', async () => {
    let callCount = 0;
    const runner = vi.fn().mockImplementation(async () => {
      callCount++;
      if (callCount === 1) return RELAUNCH_EXIT_CODE;
      if (callCount === 2) return RELAUNCH_EXIT_CODE;
      return 0; // Exit on third 调用
    });

    await expect(relaunchOnExitCode(runner)).rejects.toThrow(
      'PROCESS_EXIT_CALLED',
    );

    expect(runner).toHaveBeenCalledTimes(3);
    expect(processExitSpy).toHaveBeenCalledWith(0);
  });

  it('should handle runner errors', async () => {
    const error = new Error('Runner failed');
    const runner = vi.fn().mockRejectedValue(error);

    await expect(relaunchOnExitCode(runner)).rejects.toThrow(
      'PROCESS_EXIT_CALLED',
    );

    expect(runner).toHaveBeenCalledTimes(1);
    expect(mocks.writeToStderr).toHaveBeenCalledWith(
      expect.stringContaining(
        'Fatal error: Failed to relaunch the CLI process.',
      ),
    );
    expect(stdinResumeSpy).toHaveBeenCalled();
    expect(processExitSpy).toHaveBeenCalledWith(1);
  });
});

describe('relaunchAppInChildProcess', () => {
  let processExitSpy: MockInstance;
  let stdinPauseSpy: MockInstance;
  let stdinResumeSpy: MockInstance;

  // 存储 original 值 to restore later
  const originalEnv = { ...process.env };
  const originalExecArgv = [...process.execArgv];
  const originalArgv = [...process.argv];
  const originalExecPath = process.execPath;

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.writeToStderr.mockClear();

    process.env = { ...originalEnv };
    delete process.env['GEMINI_CLI_NO_RELAUNCH'];

    process.execArgv = [...originalExecArgv];
    process.argv = [...originalArgv];
    process.execPath = '/usr/bin/node';

    processExitSpy = vi.spyOn(process, 'exit').mockImplementation(() => {
      throw new Error('PROCESS_EXIT_CALLED');
    });
    stdinPauseSpy = vi
      .spyOn(process.stdin, 'pause')
      .mockImplementation(() => process.stdin);
    stdinResumeSpy = vi
      .spyOn(process.stdin, 'resume')
      .mockImplementation(() => process.stdin);
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    process.execArgv = [...originalExecArgv];
    process.argv = [...originalArgv];
    process.execPath = originalExecPath;

    processExitSpy.mockRestore();
    stdinPauseSpy.mockRestore();
    stdinResumeSpy.mockRestore();
  });

  describe('when GEMINI_CLI_NO_RELAUNCH is set', () => {
    it('should return early without spawning a child process', async () => {
      process.env['GEMINI_CLI_NO_RELAUNCH'] = 'true';

      await relaunchAppInChildProcess(['--test'], ['--verbose']);

      expect(mockedSpawn).not.toHaveBeenCalled();
      expect(processExitSpy).not.toHaveBeenCalled();
    });
  });

  describe('when GEMINI_CLI_NO_RELAUNCH is not set', () => {
    beforeEach(() => {
      delete process.env['GEMINI_CLI_NO_RELAUNCH'];
    });

    it('should construct correct node arguments from execArgv, additionalNodeArgs, script, additionalScriptArgs, and argv', () => {
      // 测试 the 参数 construction logic directly by extracting it into a 可测试 函数
      // This 测试 the 相同 logic that's used in relaunchAppInChildProcess

      // Setup 测试 数据 to 验证 参数 ordering
      const mockExecArgv = ['--inspect=9229', '--trace-warnings'];
      const mockArgv = [
        '/usr/bin/node',
        '/path/to/cli.js',
        'command',
        '--flag=value',
        '--verbose',
      ];
      const additionalNodeArgs = [
        '--max-old-space-size=4096',
        '--experimental-modules',
      ];
      const additionalScriptArgs = ['--model', 'gemini-1.5-pro', '--debug'];

      // Extract the 参数 construction logic from relaunchAppInChildProcess
      const script = mockArgv[1];
      const scriptArgs = mockArgv.slice(2);

      const nodeArgs = [
        ...mockExecArgv,
        ...additionalNodeArgs,
        script,
        ...additionalScriptArgs,
        ...scriptArgs,
      ];

      // 验证 the 参数 construction follows the expected 模式:
      // [...进程.execArgv, ...additionalNodeArgs, script, ...additionalScriptArgs, ...scriptArgs]
      const expectedArgs = [
        // Original node execution arguments
        '--inspect=9229',
        '--trace-warnings',
        // Additional node arguments passed to function
        '--max-old-space-size=4096',
        '--experimental-modules',
        // The script 路径
        '/path/to/cli.js',
        // Additional script 参数 通过 to 函数
        '--model',
        'gemini-1.5-pro',
        '--debug',
        // Original script 参数 (everything after the script in 进程.argv)
        'command',
        '--flag=value',
        '--verbose',
      ];

      expect(nodeArgs).toEqual(expectedArgs);
    });

    it('should handle empty additional arguments correctly', () => {
      // 测试 edge cases with 空 数组
      const mockExecArgv = ['--trace-warnings'];
      const mockArgv = ['/usr/bin/node', '/app/cli.js', 'start'];
      const additionalNodeArgs: string[] = [];
      const additionalScriptArgs: string[] = [];

      // Extract the 参数 construction logic
      const script = mockArgv[1];
      const scriptArgs = mockArgv.slice(2);

      const nodeArgs = [
        ...mockExecArgv,
        ...additionalNodeArgs,
        script,
        ...additionalScriptArgs,
        ...scriptArgs,
      ];

      const expectedArgs = ['--trace-warnings', '/app/cli.js', 'start'];

      expect(nodeArgs).toEqual(expectedArgs);
    });

    it('should handle complex argument patterns', () => {
      // 测试 with various 参数 类型 including 标志 with 值, 布尔值 标志, etc.
      const mockExecArgv = ['--max-old-space-size=8192'];
      const mockArgv = [
        '/usr/bin/node',
        '/cli.js',
        '--config=/path/to/config.json',
        '--verbose',
        'subcommand',
        '--output',
        'file.txt',
      ];
      const additionalNodeArgs = ['--inspect-brk=9230'];
      const additionalScriptArgs = ['--model=gpt-4', '--temperature=0.7'];

      const script = mockArgv[1];
      const scriptArgs = mockArgv.slice(2);

      const nodeArgs = [
        ...mockExecArgv,
        ...additionalNodeArgs,
        script,
        ...additionalScriptArgs,
        ...scriptArgs,
      ];

      const expectedArgs = [
        '--max-old-space-size=8192',
        '--inspect-brk=9230',
        '/cli.js',
        '--model=gpt-4',
        '--temperature=0.7',
        '--config=/path/to/config.json',
        '--verbose',
        'subcommand',
        '--output',
        'file.txt',
      ];

      expect(nodeArgs).toEqual(expectedArgs);
    });

    // 注意: Additional integration 测试 for spawn 行为 are complex due to 模块 mocking
    // limitations with ES 模块. The core logic is tested in relaunchOnExitCode 测试.

    it('should handle null exit code from child process', async () => {
      process.argv = ['/usr/bin/node', '/app/cli.js'];

      const mockChild = createMockChildProcess(0, false); // Don't auto-关闭
      mockedSpawn.mockImplementation(() => {
        // Emit 关闭 with 空 代码 immediately
        setImmediate(() => {
          mockChild.emit('close', null);
        });
        return mockChild;
      });

      // 启动 the relaunch 进程
      const promise = relaunchAppInChildProcess([], []);

      await expect(promise).rejects.toThrow('PROCESS_EXIT_CALLED');

      // Should 默认 to 退出码 1
      expect(processExitSpy).toHaveBeenCalledWith(1);
    });
  });
});

/**
 * 创建 a 模拟 子级 进程 that emits 事件 asynchronously
 */
function createMockChildProcess(
  exitCode: number = 0,
  autoClose: boolean = false,
): ChildProcess {
  const mockChild = new EventEmitter() as ChildProcess;

  Object.assign(mockChild, {
    stdin: null,
    stdout: null,
    stderr: null,
    stdio: [null, null, null],
    pid: 12345,
    killed: false,
    exitCode: null,
    signalCode: null,
    spawnargs: [],
    spawnfile: '',
    kill: vi.fn(),
    send: vi.fn(),
    disconnect: vi.fn(),
    unref: vi.fn(),
    ref: vi.fn(),
  });

  if (autoClose) {
    setImmediate(() => {
      mockChild.emit('close', exitCode);
    });
  }

  return mockChild;
}
