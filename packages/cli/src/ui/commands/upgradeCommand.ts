/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  AuthType,
  openBrowserSecurely,
  shouldLaunchBrowser,
  UPGRADE_URL_PAGE,
} from '@google/gemini-cli-core';
import { isUltraTier } from '../../utils/tierUtils.js';
import { CommandKind, type SlashCommand } from './types.js';

/**
 * 命令 to 打开 the 升级 page for Gemini 代码 Assist.
 * Only intended to be 显示/可用 when the user is logged in with Google.
 */
export const upgradeCommand: SlashCommand = {
  name: 'upgrade',
  kind: CommandKind.BUILT_IN,
  description: 'Upgrade your Gemini Code Assist tier for higher limits',
  autoExecute: true,
  action: async (context) => {
    const config = context.services.agentContext?.config;
    const authType = config?.getContentGeneratorConfig()?.authType;
    if (authType !== AuthType.LOGIN_WITH_GOOGLE) {
      // This 命令 should ideally be 隐藏 if not logged in with Google,
      // but we 添加 a safety 检查 here just in case.
      return {
        type: 'message',
        messageType: 'error',
        content:
          'The /upgrade command is only available when logged in with Google.',
      };
    }

    const tierName = config?.getUserTierName();
    if (isUltraTier(tierName)) {
      return {
        type: 'message',
        messageType: 'info',
        content: `You are already on the highest tier: ${tierName}.`,
      };
    }

    if (!shouldLaunchBrowser()) {
      return {
        type: 'message',
        messageType: 'info',
        content: `Please open this URL in a browser: ${UPGRADE_URL_PAGE}`,
      };
    }

    try {
      await openBrowserSecurely(UPGRADE_URL_PAGE);
    } catch (error) {
      return {
        type: 'message',
        messageType: 'error',
        content: `Failed to open upgrade page: ${error instanceof Error ? error.message : String(error)}`,
      };
    }

    return undefined;
  },
};
