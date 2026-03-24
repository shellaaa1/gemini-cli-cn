/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
  useRef,
} from 'react';
import {
  IdeClient,
  IDEConnectionStatus,
  ideContextStore,
  type IDEConnectionState,
} from '@google/gemini-cli-core';
import { useSettings } from '../contexts/SettingsContext.js';
import { isWorkspaceTrusted } from '../../config/trustedFolders.js';

export type RestartReason = 'NONE' | 'CONNECTION_CHANGE' | 'TRUST_CHANGE';

/**
 * This 钩子 listens for trust 状态 更新 from the IDE companion 扩展.
 * It provides the 当前 trust 状态 from the IDE and a reason if a 重启
 * is needed because the trust 状态 has changed.
 */
export function useIdeTrustListener() {
  const settings = useSettings();
  const [connectionStatus, setConnectionStatus] = useState<IDEConnectionStatus>(
    IDEConnectionStatus.Disconnected,
  );
  const previousTrust = useRef<boolean | undefined>(undefined);
  const [restartReason, setRestartReason] = useState<RestartReason>('NONE');
  const [needsRestart, setNeedsRestart] = useState(false);

  const subscribe = useCallback((onStoreChange: () => void) => {
    const handleStatusChange = (state: IDEConnectionState) => {
      setConnectionStatus(state.status);
      setRestartReason('CONNECTION_CHANGE');
      // Also notify useSyncExternalStore that the 数据 has changed
      onStoreChange();
    };

    const handleTrustChange = () => {
      setRestartReason('TRUST_CHANGE');
      onStoreChange();
    };

    // eslint-禁用-下一个-line @typescript-eslint/no-floating-promises
    (async () => {
      const ideClient = await IdeClient.getInstance();
      ideClient.addTrustChangeListener(handleTrustChange);
      ideClient.addStatusChangeListener(handleStatusChange);
      setConnectionStatus(ideClient.getConnectionStatus().status);
    })();
    return () => {
      // eslint-禁用-下一个-line @typescript-eslint/no-floating-promises
      (async () => {
        const ideClient = await IdeClient.getInstance();
        ideClient.removeTrustChangeListener(handleTrustChange);
        ideClient.removeStatusChangeListener(handleStatusChange);
      })();
    };
  }, []);

  const getSnapshot = () => {
    if (connectionStatus !== IDEConnectionStatus.Connected) {
      return undefined;
    }
    return ideContextStore.get()?.workspaceState?.isTrusted;
  };

  const isIdeTrusted = useSyncExternalStore(subscribe, getSnapshot);

  useEffect(() => {
    const currentTrust = isWorkspaceTrusted(settings.merged).isTrusted;
    // Trigger a 重启 if the overall trust 状态 for the CLI has changed,
    // but not on the initial trust 值.
    if (
      previousTrust.current !== undefined &&
      previousTrust.current !== currentTrust
    ) {
      setNeedsRestart(true);
    }
    previousTrust.current = currentTrust;
  }, [isIdeTrusted, settings.merged]);

  return { isIdeTrusted, needsRestart, restartReason };
}
