/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  resolveColor,
  interpolateColor,
  getThemeTypeFromBackgroundColor,
  INK_SUPPORTED_NAMES,
  INK_NAME_TO_HEX_MAP,
  getLuminance,
  CSS_NAME_TO_HEX_MAP,
} from './theme.js';

export {
  resolveColor,
  interpolateColor,
  getThemeTypeFromBackgroundColor,
  INK_SUPPORTED_NAMES,
  INK_NAME_TO_HEX_MAP,
  getLuminance,
  CSS_NAME_TO_HEX_MAP,
};

/**
 * 检查 if a color 字符串 is 有效 (hex, Ink-supported color name, or CSS color name).
 * 此函数 uses the same validation logic as the Theme 类's _resolveColor 方法
 * to ensure consistency between validation and resolution.
 * @param color The color 字符串 to 验证.
 * @returns 真 if the color is 有效.
 */
export function isValidColor(color: string): boolean {
  const lowerColor = color.toLowerCase();

  // 1. 检查 if it's a hex 代码
  if (lowerColor.startsWith('#')) {
    return /^#[0-9A-Fa-f]{3}([0-9A-Fa-f]{3})?$/.test(color);
  }

  // 2. 检查 if it's an Ink supported name
  if (INK_SUPPORTED_NAMES.has(lowerColor)) {
    return true;
  }

  // 3. 检查 if it's a known CSS 名称 we can 映射 to hex
  if (CSS_NAME_TO_HEX_MAP[lowerColor]) {
    return true;
  }

  // 4. Not a 有效 color
  return false;
}

/**
 * 返回 a "安全" background color to use in 低-color terminals if the
 * 终端 background is a 标准 black or white.
 * 返回 未定义 if no 安全 background color is 可用 for the given
 * 终端 background.
 */
export function getSafeLowColorBackground(
  terminalBg: string,
): string | undefined {
  const resolvedTerminalBg = resolveColor(terminalBg) || terminalBg;
  if (
    resolvedTerminalBg === 'black' ||
    resolvedTerminalBg === '#000000' ||
    resolvedTerminalBg === '#000'
  ) {
    return '#1c1c1c';
  }
  if (
    resolvedTerminalBg === 'white' ||
    resolvedTerminalBg === '#ffffff' ||
    resolvedTerminalBg === '#fff'
  ) {
    return '#eeeeee';
  }
  return undefined;
}

// Hysteresis thresholds to 防止 flickering when the background color
// is ambiguous (near the midpoint).
export const LIGHT_THEME_LUMINANCE_THRESHOLD = 140;
export const DARK_THEME_LUMINANCE_THRESHOLD = 110;

/**
 * 确定是否 the theme 应该是 switched based on background luminance.
 * Uses hysteresis to 防止 flickering.
 *
 * @param currentThemeName The 名称 of the currently 活动 theme
 * @param luminance The calculated relative luminance of the background (0-255)
 * @param defaultThemeName The 名称 of the 默认 (暗) theme
 * @param defaultLightThemeName The 名称 of the 默认 轻 theme
 * @returns The 名称 of the theme to switch to, or 未定义 if no switch is needed.
 */
export function shouldSwitchTheme(
  currentThemeName: string | undefined,
  luminance: number,
  defaultThemeName: string,
  defaultLightThemeName: string,
): string | undefined {
  const isDefaultTheme =
    currentThemeName === defaultThemeName || currentThemeName === undefined;
  const isDefaultLightTheme = currentThemeName === defaultLightThemeName;

  if (luminance > LIGHT_THEME_LUMINANCE_THRESHOLD && isDefaultTheme) {
    return defaultLightThemeName;
  } else if (
    luminance < DARK_THEME_LUMINANCE_THRESHOLD &&
    isDefaultLightTheme
  ) {
    return defaultThemeName;
  }

  return undefined;
}

/**
 * Parses an X11 RGB 字符串 (e.g. from OSC 11) into a hex color 字符串.
 * Supports 1-4 digit hex 值 per channel (e.g., F, FF, FFF, FFFF).
 *
 * @param rHex Red component as hex 字符串
 * @param gHex Green component as hex 字符串
 * @param bHex Blue component as hex 字符串
 * @returns Hex color 字符串 (e.g. #RRGGBB)
 */
export function parseColor(rHex: string, gHex: string, bHex: string): string {
  const parseComponent = (hex: string) => {
    const val = parseInt(hex, 16);
    if (hex.length === 1) return (val / 15) * 255;
    if (hex.length === 2) return val;
    if (hex.length === 3) return (val / 4095) * 255;
    if (hex.length === 4) return (val / 65535) * 255;
    return val;
  };

  const r = parseComponent(rHex);
  const g = parseComponent(gHex);
  const b = parseComponent(bHex);

  const toHex = (c: number) => Math.round(c).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}
