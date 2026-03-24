/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    // 首先，给日志信息对象添加时间戳
    winston.format.timestamp({
      format: 'YYYY-MM-DD HH:mm:ss.SSS A', // 自定义时间戳格式
    }),
    // 这里定义自定义输出格式
    winston.format.printf((info) => {
      const { level, timestamp, message, ...rest } = info;
      return (
        `[${level.toUpperCase()}] ${timestamp} -- ${message}` +
        `${Object.keys(rest).length > 0 ? `\n${JSON.stringify(rest, null, 2)}` : ''}`
      ); // 仅在存在 rest 内容时打印
    }),
  ),
  transports: [new winston.transports.Console()],
});

export { logger };
