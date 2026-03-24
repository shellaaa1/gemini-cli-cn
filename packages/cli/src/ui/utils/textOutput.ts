/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * A utility to manage writing 文本 to stdout, ensuring that newlines
 * are handled consistently and robustly across the application.
 */

import stripAnsi from 'strip-ansi';

export class TextOutput {
  private atStartOfLine = true;
  private outputStream: NodeJS.WriteStream;

  constructor(outputStream: NodeJS.WriteStream = process.stdout) {
    this.outputStream = outputStream;
  }

  /**
   * 写入 a 字符串 to stdout.
   * @param str The 字符串 to 写入.
   */
  write(str: string): void {
    if (str.length === 0) {
      return;
    }
    this.outputStream.write(str);
    const strippedStr = stripAnsi(str);
    if (strippedStr.length > 0) {
      this.atStartOfLine = strippedStr.endsWith('\n');
    }
  }

  /**
   * 写入 a 字符串 to stdout, ensuring it starts on a 新 line.
   * If the 上一个 输出 did not end with a newline, one 将被 added.
   * This prevents adding extra blank lines if a newline already exists.
   * @param str The 字符串 to 写入.
   */
  writeOnNewLine(str: string): void {
    if (!this.atStartOfLine) {
      this.write('\n');
    }
    this.write(str);
  }

  /**
   * Ensures that the 输出 ends with a newline. If the 最后一个 character
   * written was not a newline, one 将被 added.
   */
  ensureTrailingNewline(): void {
    if (!this.atStartOfLine) {
      this.write('\n');
    }
  }
}
