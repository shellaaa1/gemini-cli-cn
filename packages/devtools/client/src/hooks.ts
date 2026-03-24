/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import type {
  NetworkLog,
  InspectorConsoleLog as ConsoleLog,
} from '../../src/types.js';

export type { NetworkLog };
export type { InspectorConsoleLog as ConsoleLog } from '../../src/types.js';

export function useDevToolsData() {
  const [networkLogs, setNetworkLogs] = useState<NetworkLog[]>([]);
  const [consoleLogs, setConsoleLogs] = useState<ConsoleLog[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [connectedSessions, setConnectedSessions] = useState<string[]>([]);

  useEffect(() => {
    const evtSource = new EventSource('/events');

    evtSource.onopen = () => setIsConnected(true);
    evtSource.onerror = () => setIsConnected(false);

    evtSource.addEventListener('snapshot', (e) => {
      try {
        const data = JSON.parse(e.data);
        // 与现有数据合并以在服务器重启后保留日志
        setNetworkLogs((prev) => {
          if (data.networkLogs.length === 0) return prev;
          const merged = new Map(prev.map((l: NetworkLog) => [l.id, l]));
          for (const log of data.networkLogs) merged.set(log.id, log);
          return Array.from(merged.values());
        });
        setConsoleLogs((prev) => {
          if (data.consoleLogs.length === 0) return prev;
          const existingIds = new Set(prev.map((l: ConsoleLog) => l.id));
          const newLogs = data.consoleLogs.filter(
            (l: ConsoleLog) => !existingIds.has(l.id),
          );
          const merged = [...prev, ...newLogs];
          return merged.length > 5000 ? merged.slice(-5000) : merged;
        });
        setConnectedSessions(data.sessions);
      } catch {
        // 格式错误的快照 —— 忽略
      }
    });

    evtSource.addEventListener('network', (e) => {
      try {
        const log = JSON.parse(e.data) as NetworkLog;
        setNetworkLogs((prev) => {
          const idx = prev.findIndex((l) => l.id === log.id);
          if (idx > -1) {
            const next = [...prev];
            next[idx] = log;
            return next;
          }
          return [...prev, log];
        });
      } catch {
        // 格式错误的网络事件 —— 忽略
      }
    });

    evtSource.addEventListener('console', (e) => {
      try {
        const log = JSON.parse(e.data) as ConsoleLog;
        setConsoleLogs((prev) => {
          const next = [...prev, log];
          return next.length > 5000 ? next.slice(-5000) : next;
        });
      } catch {
        // 格式错误的控制台事件 —— 忽略
      }
    });

    evtSource.addEventListener('session', (e) => {
      try {
        setConnectedSessions(JSON.parse(e.data));
      } catch {
        // 格式错误的会话事件 —— 忽略
      }
    });

    return () => evtSource.close();
  }, []);

  return { networkLogs, consoleLogs, isConnected, connectedSessions };
}
