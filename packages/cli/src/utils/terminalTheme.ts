/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  type TerminalBackgroundColor,
  terminalCapabilityManager,
} from '../ui/utils/terminalCapabilityManager.js';
import { themeManager, DEFAULT_THEME } from '../ui/themes/theme-manager.js';
import { pickDefaultThemeName } from '../ui/themes/theme.js';
import { getThemeTypeFromBackgroundColor } from '../ui/themes/color-utils.js';
import type { LoadedSettings } from '../config/settings.js';
import { type Config, coreEvents, debugLogger } from '@google/gemini-cli-core';

/**
 * Detects 终端 capabilities, 加载 themes, and 设置 the 活动 theme.
 * @param 配置 The application 配置.
 * @param 设置 The loaded 设置.
 * @returns The detected 终端 background color.
 */
export async function setupTerminalAndTheme(
  config: Config,
  settings: LoadedSettings,
): Promise<TerminalBackgroundColor> {
  let terminalBackground: TerminalBackgroundColor = undefined;
  if (config.isInteractive() && process.stdin.isTTY) {
    // Detect 终端 capabilities (Kitty protocol, background color) in 并行.
    await terminalCapabilityManager.detectCapabilities();
    terminalBackground = terminalCapabilityManager.getTerminalBackgroundColor();
  }

  // 加载 自定义 themes from 设置
  themeManager.loadCustomThemes(settings.merged.ui.customThemes);

  if (settings.merged.ui.theme) {
    if (!themeManager.setActiveTheme(settings.merged.ui.theme)) {
      // If the theme is not found during initial 加载, 日志 a 警告 and continue.
      // The useThemeCommand 钩子 in AppContainer.tsx will 处理 opening the dialog.
      debugLogger.warn(
        `Warning: Theme "${settings.merged.ui.theme}" not found.`,
      );
    }
  } else {
    // If no theme is 集合, 检查 终端 background color
    const themeName = pickDefaultThemeName(
      terminalBackground,
      themeManager.getAllThemes(),
      DEFAULT_THEME.name,
      'Default Light',
    );
    themeManager.setActiveTheme(themeName);
  }

  config.setTerminalBackground(terminalBackground);
  themeManager.setTerminalBackground(terminalBackground);

  if (terminalBackground !== undefined) {
    const currentTheme = themeManager.getActiveTheme();
    if (!themeManager.isThemeCompatible(currentTheme, terminalBackground)) {
      const backgroundType =
        getThemeTypeFromBackgroundColor(terminalBackground);
      coreEvents.emitFeedback(
        'warning',
        `Theme '${currentTheme.name}' (${currentTheme.type}) might look incorrect on your ${backgroundType} terminal background. Type /theme to change theme.`,
      );
    }
  }

  return terminalBackground;
}
