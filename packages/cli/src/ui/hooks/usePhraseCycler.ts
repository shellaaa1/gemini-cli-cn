/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { INFORMATIVE_TIPS } from '../constants/tips.js';
import { WITTY_LOADING_PHRASES } from '../constants/wittyPhrases.js';
import type { LoadingPhrasesMode } from '../../config/settings.js';

export const PHRASE_CHANGE_INTERVAL_MS = 15000;
export const INTERACTIVE_SHELL_WAITING_PHRASE =
  'Interactive shell awaiting input... press tab to focus shell';

/**
 * 自定义 钩子 to manage cycling through 加载中 phrases.
 * @param isActive Whether the phrase cycling 应该是 活动.
 * @param isWaiting Whether to show a 特定 等待中 phrase.
 * @param shouldShowFocusHint Whether to show the Shell focus hint.
 * @param loadingPhrasesMode Which phrases to show: tips, witty, 所有, or off.
 * @param customPhrases 可选 列表 of 自定义 phrases to use instead of built-in witty phrases.
 * @returns The 当前 加载中 phrase.
 */
export const usePhraseCycler = (
  isActive: boolean,
  isWaiting: boolean,
  shouldShowFocusHint: boolean,
  loadingPhrasesMode: LoadingPhrasesMode = 'tips',
  customPhrases?: string[],
) => {
  const [currentLoadingPhrase, setCurrentLoadingPhrase] = useState<
    string | undefined
  >(undefined);

  const phraseIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasShownFirstRequestTipRef = useRef(false);

  useEffect(() => {
    // Always 清晰 on re-运行
    if (phraseIntervalRef.current) {
      clearInterval(phraseIntervalRef.current);
      phraseIntervalRef.current = null;
    }

    if (shouldShowFocusHint) {
      setCurrentLoadingPhrase(INTERACTIVE_SHELL_WAITING_PHRASE);
      return;
    }

    if (isWaiting) {
      setCurrentLoadingPhrase('Waiting for user confirmation...');
      return;
    }

    if (!isActive || loadingPhrasesMode === 'off') {
      setCurrentLoadingPhrase(undefined);
      return;
    }

    const wittyPhrases =
      customPhrases && customPhrases.length > 0
        ? customPhrases
        : WITTY_LOADING_PHRASES;

    const setRandomPhrase = () => {
      let phraseList: readonly string[];

      switch (loadingPhrasesMode) {
        case 'tips':
          phraseList = INFORMATIVE_TIPS;
          break;
        case 'witty':
          phraseList = wittyPhrases;
          break;
        case 'all':
          // Show a tip on the 第一个 请求 after startup, then continue with 1/6 chance
          if (!hasShownFirstRequestTipRef.current) {
            phraseList = INFORMATIVE_TIPS;
            hasShownFirstRequestTipRef.current = true;
          } else {
            const showTip = Math.random() < 1 / 6;
            phraseList = showTip ? INFORMATIVE_TIPS : wittyPhrases;
          }
          break;
        default:
          phraseList = INFORMATIVE_TIPS;
          break;
      }

      const randomIndex = Math.floor(Math.random() * phraseList.length);
      setCurrentLoadingPhrase(phraseList[randomIndex]);
    };

    // Select an initial 随机 phrase
    setRandomPhrase();

    phraseIntervalRef.current = setInterval(() => {
      // Select a 新 随机 phrase
      setRandomPhrase();
    }, PHRASE_CHANGE_INTERVAL_MS);

    return () => {
      if (phraseIntervalRef.current) {
        clearInterval(phraseIntervalRef.current);
        phraseIntervalRef.current = null;
      }
    };
  }, [
    isActive,
    isWaiting,
    shouldShowFocusHint,
    loadingPhrasesMode,
    customPhrases,
  ]);

  return currentLoadingPhrase;
};
