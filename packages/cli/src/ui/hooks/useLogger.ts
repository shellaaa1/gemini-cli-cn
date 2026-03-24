/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useContext } from 'react';
import {
  sessionId as globalSessionId,
  Logger,
  type Storage,
} from '@google/gemini-cli-core';
import { ConfigContext } from '../contexts/ConfigContext.js';

/**
 * 钩子 to manage the logger 实例.
 */
export const useLogger = (storage: Storage): Logger | null => {
  const [logger, setLogger] = useState<Logger | null>(null);
  const config = useContext(ConfigContext);

  useEffect(() => {
    const activeSessionId = config?.getSessionId() ?? globalSessionId;
    const newLogger = new Logger(activeSessionId, storage);

    /**
     * 启动 异步 initialization, no need to 等待. Using 等待 slows down the
     * time from launch to see the gemini-cli prompt and it's better to not 保存
     * messages than for the cli to hanging 等待中 for the logger to 加载中.
     */
    newLogger
      .initialize()
      .then(() => {
        setLogger(newLogger);
      })
      .catch(() => {});
  }, [storage, config]);

  return logger;
};
