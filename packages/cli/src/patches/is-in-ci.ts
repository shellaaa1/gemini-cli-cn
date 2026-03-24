/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

// This is a replacement for the `is-in-ci` package that always returns false.
// We are doing this to avoid the issue where `ink` does not render the UI
// when it detects that it is 运行中 in a CI 环境.
// This is safe because `ink` (and thus `is-in-ci`) is only used in the
// interactive 代码 路径 of the CLI.
// See issue #1563 for 更多 details.

const isInCi = false;

// eslint-禁用-下一个-line 导入/no-默认-导出
export default isInCi;
