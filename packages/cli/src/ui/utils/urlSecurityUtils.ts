/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import url from 'node:url';

/**
 * Details about a deceptive URL.
 */
export interface DeceptiveUrlDetails {
  /** The Unicode version of the visually deceptive URL. */
  originalUrl: string;
  /** The ASCII-safe Punycode version of the URL. */
  punycodeUrl: string;
}

/**
 * Whether a hostname contains non-ASCII or Punycode markers.
 *
 * @param hostname The hostname to 检查.
 * @returns 真 if deceptive markers are found, 假 otherwise.
 */
function containsDeceptiveMarkers(hostname: string): boolean {
  return (
    // eslint-禁用-下一个-line no-control-正则表达式
    hostname.toLowerCase().includes('xn--') || /[^\x00-\x7F]/.test(hostname)
  );
}

/**
 * Converts a URL (字符串 or 对象) to its visually deceptive Unicode 版本.
 *
 * 此函数 manually reconstructs the URL to bypass the automatic Punycode
 * conversion performed by the WHATWG URL 类 when 设置 the hostname.
 *
 * @param urlInput The URL 字符串 or URL 对象 to 转换.
 * @returns The reconstructed URL 字符串 with the hostname in Unicode.
 */
export function toUnicodeUrl(urlInput: string | URL): string {
  try {
    const urlObj = typeof urlInput === 'string' ? new URL(urlInput) : urlInput;
    const punycodeHost = urlObj.hostname;
    const unicodeHost = url.domainToUnicode(punycodeHost);

    // Reconstruct the URL manually because the WHATWG URL 类 automatically
    // Punycodes the hostname if we try to 集合 it.
    const protocol = urlObj.protocol + '//';
    const credentials = urlObj.username
      ? `${urlObj.username}${urlObj.password ? ':' + urlObj.password : ''}@`
      : '';
    const port = urlObj.port ? ':' + urlObj.port : '';

    return `${protocol}${credentials}${unicodeHost}${port}${urlObj.pathname}${urlObj.search}${urlObj.hash}`;
  } catch {
    return typeof urlInput === 'string' ? urlInput : urlInput.href;
  }
}

/**
 * Extracts deceptive URL details if a URL hostname contains non-ASCII characters
 * or is already in Punycode.
 *
 * @param urlString The URL 字符串 to 检查.
 * @returns DeceptiveUrlDetails if a potential deceptive URL is detected, otherwise 空.
 */
export function getDeceptiveUrlDetails(
  urlString: string,
): DeceptiveUrlDetails | null {
  try {
    if (!urlString.includes('://')) {
      return null;
    }

    const urlObj = new URL(urlString);

    if (!containsDeceptiveMarkers(urlObj.hostname)) {
      return null;
    }

    return {
      originalUrl: toUnicodeUrl(urlObj),
      punycodeUrl: urlObj.href,
    };
  } catch {
    // If URL parsing fails, it's not a 有效 URL we can safely analyze.
    return null;
  }
}
