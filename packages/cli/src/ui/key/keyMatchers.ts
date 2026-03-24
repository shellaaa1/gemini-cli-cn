/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Key } from '../hooks/useKeypress.js';
import type { KeyBindingConfig } from './keyBindings.js';
import {
  Command,
  defaultKeyBindingConfig,
  loadCustomKeybindings,
} from './keyBindings.js';

/**
 * 检查 if a 键 matches 任何 of the bindings for a 命令
 */
function matchCommand(
  command: Command,
  key: Key,
  config: KeyBindingConfig = defaultKeyBindingConfig,
): boolean {
  const bindings = config.get(command);
  if (!bindings) return false;
  return bindings.some((binding) => binding.matches(key));
}

/**
 * 键 matcher 函数 类型
 */
type KeyMatcher = (key: Key) => boolean;

/**
 * 类型 for 键 matchers mapped to 命令 enum
 */
export type KeyMatchers = {
  readonly [C in Command]: KeyMatcher;
};

/**
 * 创建 键 matchers from a 键 binding 配置
 */
export function createKeyMatchers(
  config: KeyBindingConfig = defaultKeyBindingConfig,
): KeyMatchers {
  // eslint-禁用-下一个-line @typescript-eslint/no-不安全-类型-断言
  const matchers = {} as { [C in Command]: KeyMatcher };

  for (const command of Object.values(Command)) {
    matchers[command] = (key: Key) => matchCommand(command, key, config);
  }

  return matchers as KeyMatchers;
}

/**
 * 默认 键 binding matchers using the 默认 配置
 */
export const defaultKeyMatchers: KeyMatchers = createKeyMatchers(
  defaultKeyBindingConfig,
);

// Re-导出 命令 for convenience
export { Command };

/**
 * 加载 and 创建 键 matchers including user customizations.
 */
export async function loadKeyMatchers(): Promise<{
  matchers: KeyMatchers;
  errors: string[];
}> {
  const { config, errors } = await loadCustomKeybindings();
  return {
    matchers: createKeyMatchers(config),
    errors,
  };
}
