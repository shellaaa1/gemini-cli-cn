/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  vi,
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  type Mock,
} from 'vitest';
import { act } from 'react';
import { renderHook, mockSettings } from '../../test-utils/render.js';
import { waitFor } from '../../test-utils/async.js';
import {
  type Config,
  type FallbackModelHandler,
  type FallbackIntent,
  UserTierId,
  AuthType,
  TerminalQuotaError,
  makeFakeConfig,
  type GoogleApiError,
  RetryableQuotaError,
  PREVIEW_GEMINI_MODEL,
  ModelNotFoundError,
  DEFAULT_GEMINI_MODEL,
  DEFAULT_GEMINI_FLASH_MODEL,
  getG1CreditBalance,
  shouldAutoUseCredits,
  shouldShowOverageMenu,
  shouldShowEmptyWalletMenu,
  logBillingEvent,
  G1_CREDIT_TYPE,
} from '@google/gemini-cli-core';
import { useQuotaAndFallback } from './useQuotaAndFallback.js';
import type { UseHistoryManagerReturn } from './useHistoryManager.js';
import { MessageType } from '../types.js';

// Use a 类型 alias for SpyInstance as it's not directly 出口
type SpyInstance = ReturnType<typeof vi.spyOn>;

vi.mock('@google/gemini-cli-core', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('@google/gemini-cli-core')>();
  return {
    ...actual,
    getG1CreditBalance: vi.fn(),
    shouldAutoUseCredits: vi.fn(),
    shouldShowOverageMenu: vi.fn(),
    shouldShowEmptyWalletMenu: vi.fn(),
    logBillingEvent: vi.fn(),
  };
});

describe('useQuotaAndFallback', () => {
  let mockConfig: Config;
  let mockHistoryManager: UseHistoryManagerReturn;
  let mockSetModelSwitchedFromQuotaError: Mock;
  let mockOnShowAuthSelection: Mock;
  let setFallbackHandlerSpy: SpyInstance;
  let mockGoogleApiError: GoogleApiError;

  beforeEach(() => {
    mockConfig = makeFakeConfig();
    mockGoogleApiError = {
      code: 429,
      message: 'mock error',
      details: [],
    };

    // 监视 on 该方法 that requires the 私有 字段 and 模拟 its 返回.
    // 这是 cleaner than modifying 该配置 类 for 测试.
    vi.spyOn(mockConfig, 'getContentGeneratorConfig').mockReturnValue({
      authType: AuthType.LOGIN_WITH_GOOGLE,
    });

    mockHistoryManager = {
      addItem: vi.fn(),
      history: [],
      updateItem: vi.fn(),
      clearItems: vi.fn(),
      loadHistory: vi.fn(),
    };
    mockSetModelSwitchedFromQuotaError = vi.fn();
    mockOnShowAuthSelection = vi.fn();

    setFallbackHandlerSpy = vi.spyOn(mockConfig, 'setFallbackModelHandler');
    vi.spyOn(mockConfig, 'setQuotaErrorOccurred');
    vi.spyOn(mockConfig, 'setModel');
    vi.spyOn(mockConfig, 'setActiveModel');
    vi.spyOn(mockConfig, 'activateFallbackMode');

    // 模拟 billing utility functions
    vi.mocked(getG1CreditBalance).mockReturnValue(0);
    vi.mocked(shouldAutoUseCredits).mockReturnValue(false);
    vi.mocked(shouldShowOverageMenu).mockReturnValue(false);
    vi.mocked(shouldShowEmptyWalletMenu).mockReturnValue(false);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should register a fallback handler on initialization', async () => {
    await renderHook(() =>
      useQuotaAndFallback({
        config: mockConfig,
        historyManager: mockHistoryManager,
        userTier: UserTierId.FREE,
        setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
        onShowAuthSelection: mockOnShowAuthSelection,
        paidTier: null,
        settings: mockSettings,
      }),
    );

    expect(setFallbackHandlerSpy).toHaveBeenCalledTimes(1);
    expect(setFallbackHandlerSpy.mock.calls[0][0]).toBeInstanceOf(Function);
  });

  describe('Fallback Handler Logic', () => {
    it('should show fallback dialog but omit switch to API key message if authType is not LOGIN_WITH_GOOGLE', async () => {
      // 重写 the 默认 模拟 from beforeEach for this 特定 测试
      vi.spyOn(mockConfig, 'getContentGeneratorConfig').mockReturnValue({
        authType: AuthType.USE_GEMINI,
      });

      const { result } = await renderHook(() =>
        useQuotaAndFallback({
          config: mockConfig,
          historyManager: mockHistoryManager,
          userTier: UserTierId.FREE,
          setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
          onShowAuthSelection: mockOnShowAuthSelection,
          paidTier: null,
          settings: mockSettings,
        }),
      );

      const handler = setFallbackHandlerSpy.mock
        .calls[0][0] as FallbackModelHandler;

      const error = new TerminalQuotaError(
        'pro quota',
        mockGoogleApiError,
        1000 * 60 * 5,
      );

      act(() => {
        void handler('gemini-pro', 'gemini-flash', error);
      });

      expect(result.current.proQuotaRequest).not.toBeNull();
      expect(result.current.proQuotaRequest?.message).not.toContain(
        '/auth to switch to API key.',
      );
    });

    it('should auto-retry transient capacity failures in low verbosity mode', async () => {
      const { result } = await renderHook(() =>
        useQuotaAndFallback({
          config: mockConfig,
          historyManager: mockHistoryManager,
          userTier: UserTierId.FREE,
          setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
          onShowAuthSelection: mockOnShowAuthSelection,
          paidTier: null,
          settings: mockSettings,
          errorVerbosity: 'low',
        }),
      );

      const handler = setFallbackHandlerSpy.mock
        .calls[0][0] as FallbackModelHandler;
      const intent = await handler(
        'gemini-pro',
        'gemini-flash',
        new RetryableQuotaError('retryable quota', mockGoogleApiError, 5),
      );

      expect(intent).toBe('retry_once');
      expect(result.current.proQuotaRequest).toBeNull();
      expect(mockSetModelSwitchedFromQuotaError).not.toHaveBeenCalledWith(true);
      expect(mockConfig.setQuotaErrorOccurred).not.toHaveBeenCalledWith(true);
    });

    it('should still prompt for terminal quota in low verbosity mode', async () => {
      const { result } = await renderHook(() =>
        useQuotaAndFallback({
          config: mockConfig,
          historyManager: mockHistoryManager,
          userTier: UserTierId.FREE,
          setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
          onShowAuthSelection: mockOnShowAuthSelection,
          paidTier: null,
          settings: mockSettings,
          errorVerbosity: 'low',
        }),
      );

      const handler = setFallbackHandlerSpy.mock
        .calls[0][0] as FallbackModelHandler;
      let promise: Promise<FallbackIntent | null>;
      act(() => {
        promise = handler(
          'gemini-pro',
          'gemini-flash',
          new TerminalQuotaError('pro quota', mockGoogleApiError),
        );
      });

      expect(result.current.proQuotaRequest).not.toBeNull();

      act(() => {
        result.current.handleProQuotaChoice('retry_later');
      });
      await promise!;
    });

    describe('Interactive Fallback', () => {
      it('should set an interactive request for a terminal quota error', async () => {
        const { result } = await renderHook(() =>
          useQuotaAndFallback({
            config: mockConfig,
            historyManager: mockHistoryManager,
            userTier: UserTierId.FREE,
            setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
            onShowAuthSelection: mockOnShowAuthSelection,
            paidTier: null,
            settings: mockSettings,
          }),
        );

        const handler = setFallbackHandlerSpy.mock
          .calls[0][0] as FallbackModelHandler;

        let promise: Promise<FallbackIntent | null>;
        const error = new TerminalQuotaError(
          'pro quota',
          mockGoogleApiError,
          1000 * 60 * 5,
        ); // 5 minutes
        act(() => {
          promise = handler('gemini-pro', 'gemini-flash', error);
        });

        // The 钩子 should now have a 待处理 请求 for the UI to 处理
        const request = result.current.proQuotaRequest;
        expect(request).not.toBeNull();
        expect(request?.failedModel).toBe('gemini-pro');
        expect(request?.isTerminalQuotaError).toBe(true);

        const message = request!.message;
        expect(message).toContain('Usage limit reached for all Pro models.');
        expect(message).toContain('Access resets at'); // From getResetTimeMessage
        expect(message).toContain('/stats model for usage details');
        expect(message).toContain('/model to switch models.');
        expect(message).toContain('/auth to switch to API key.');

        expect(mockHistoryManager.addItem).not.toHaveBeenCalled();

        // Simulate the user choosing to continue with the fallback model
        act(() => {
          result.current.handleProQuotaChoice('retry_always');
        });

        // The original Promise from the 处理程序 should now resolve
        const intent = await promise!;
        expect(intent).toBe('retry_always');

        // The 待处理 请求 应该是 cleared from the 状态
        expect(result.current.proQuotaRequest).toBeNull();
        expect(mockHistoryManager.addItem).toHaveBeenCalledTimes(1);
      });

      it('should show the model name for a terminal quota error on a non-pro model', async () => {
        const { result } = await renderHook(() =>
          useQuotaAndFallback({
            config: mockConfig,
            historyManager: mockHistoryManager,
            userTier: UserTierId.FREE,
            setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
            onShowAuthSelection: mockOnShowAuthSelection,
            paidTier: null,
            settings: mockSettings,
          }),
        );

        const handler = setFallbackHandlerSpy.mock
          .calls[0][0] as FallbackModelHandler;

        let promise: Promise<FallbackIntent | null>;
        const error = new TerminalQuotaError(
          'flash quota',
          mockGoogleApiError,
          1000 * 60 * 5,
        );
        act(() => {
          promise = handler('gemini-flash', 'gemini-pro', error);
        });

        const request = result.current.proQuotaRequest;
        expect(request).not.toBeNull();
        expect(request?.failedModel).toBe('gemini-flash');

        const message = request!.message;
        expect(message).toContain('Usage limit reached for gemini-flash.');
        expect(message).not.toContain('all Pro models');

        act(() => {
          result.current.handleProQuotaChoice('retry_later');
        });

        await promise!;
      });

      it('should handle terminal quota error without retry delay', async () => {
        const { result } = await renderHook(() =>
          useQuotaAndFallback({
            config: mockConfig,
            historyManager: mockHistoryManager,
            userTier: UserTierId.FREE,
            setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
            onShowAuthSelection: mockOnShowAuthSelection,
            paidTier: null,
            settings: mockSettings,
          }),
        );

        const handler = setFallbackHandlerSpy.mock
          .calls[0][0] as FallbackModelHandler;

        let promise: Promise<FallbackIntent | null>;
        const error = new TerminalQuotaError('no delay', mockGoogleApiError);
        act(() => {
          promise = handler('gemini-pro', 'gemini-flash', error);
        });

        const request = result.current.proQuotaRequest;
        const message = request!.message;
        expect(message).not.toContain('Access resets at');
        expect(message).toContain('Usage limit reached for all Pro models.');

        act(() => {
          result.current.handleProQuotaChoice('retry_later');
        });

        await promise!;
      });

      it('should handle race conditions by stopping subsequent requests', async () => {
        const { result } = await renderHook(() =>
          useQuotaAndFallback({
            config: mockConfig,
            historyManager: mockHistoryManager,
            userTier: UserTierId.FREE,
            setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
            onShowAuthSelection: mockOnShowAuthSelection,
            paidTier: null,
            settings: mockSettings,
          }),
        );

        const handler = setFallbackHandlerSpy.mock
          .calls[0][0] as FallbackModelHandler;

        let promise1: Promise<FallbackIntent | null>;
        act(() => {
          promise1 = handler(
            'gemini-pro',
            'gemini-flash',
            new TerminalQuotaError('pro quota 1', mockGoogleApiError),
          );
        });

        const firstRequest = result.current.proQuotaRequest;
        expect(firstRequest).not.toBeNull();

        let result2: FallbackIntent | null;
        await act(async () => {
          result2 = await handler(
            'gemini-pro',
            'gemini-flash',
            new TerminalQuotaError('pro quota 2', mockGoogleApiError),
          );
        });

        // The 锁定 should have 已停止 the second 请求
        expect(result2!).toBe('stop');
        expect(result.current.proQuotaRequest).toBe(firstRequest);

        act(() => {
          result.current.handleProQuotaChoice('retry_always');
        });

        const intent1 = await promise1!;
        expect(intent1).toBe('retry_always');
        expect(result.current.proQuotaRequest).toBeNull();
      });

      // Non-TerminalQuotaError 测试 cases
      const testCases = [
        {
          description: 'generic error',
          error: new Error('some error'),
        },
        {
          description: 'retryable quota error',
          error: new RetryableQuotaError(
            'retryable quota',
            mockGoogleApiError,
            5,
          ),
        },
      ];

      for (const { description, error } of testCases) {
        it(`should handle ${description} correctly`, async () => {
          const { result } = await renderHook(() =>
            useQuotaAndFallback({
              config: mockConfig,
              historyManager: mockHistoryManager,
              userTier: UserTierId.FREE,
              setModelSwitchedFromQuotaError:
                mockSetModelSwitchedFromQuotaError,
              onShowAuthSelection: mockOnShowAuthSelection,
              paidTier: null,
              settings: mockSettings,
            }),
          );

          const handler = setFallbackHandlerSpy.mock
            .calls[0][0] as FallbackModelHandler;

          let promise: Promise<FallbackIntent | null>;
          act(() => {
            promise = handler('model-A', 'model-B', error);
          });

          // The 钩子 should now have a 待处理 请求 for the UI to 处理
          const request = result.current.proQuotaRequest;
          expect(request).not.toBeNull();
          expect(request?.failedModel).toBe('model-A');
          expect(request?.isTerminalQuotaError).toBe(false);

          // 检查 that the 正确 initial 消息 was generated
          expect(mockHistoryManager.addItem).not.toHaveBeenCalled();
          const message = request!.message;
          expect(message).toContain(
            'We are currently experiencing high demand.',
          );

          // Simulate the user choosing to continue with the fallback model
          act(() => {
            result.current.handleProQuotaChoice('retry_always');
          });

          expect(mockSetModelSwitchedFromQuotaError).toHaveBeenCalledWith(true);
          // The original Promise from the 处理程序 should now resolve
          const intent = await promise!;
          expect(intent).toBe('retry_always');

          // The 待处理 请求 应该是 cleared from the 状态
          expect(result.current.proQuotaRequest).toBeNull();
          expect(mockConfig.setQuotaErrorOccurred).toHaveBeenCalledWith(true);

          // 检查 for the "Switched to fallback model" 消息
          expect(mockHistoryManager.addItem).toHaveBeenCalledTimes(1);
          const lastCall = (mockHistoryManager.addItem as Mock).mock
            .calls[0][0];
          expect(lastCall.type).toBe(MessageType.INFO);
          expect(lastCall.text).toContain('Switched to fallback model model-B');
        });
      }

      it('should handle ModelNotFoundError correctly', async () => {
        const { result } = await renderHook(() =>
          useQuotaAndFallback({
            config: mockConfig,
            historyManager: mockHistoryManager,
            userTier: UserTierId.FREE,
            setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
            onShowAuthSelection: mockOnShowAuthSelection,
            paidTier: null,
            settings: mockSettings,
          }),
        );

        const handler = setFallbackHandlerSpy.mock
          .calls[0][0] as FallbackModelHandler;

        let promise: Promise<FallbackIntent | null>;
        const error = new ModelNotFoundError('model not found', 404);

        act(() => {
          promise = handler('gemini-3-pro-preview', 'gemini-2.5-pro', error);
        });

        // The 钩子 should now have a 待处理 请求 for the UI to 处理
        const request = result.current.proQuotaRequest;
        expect(request).not.toBeNull();
        expect(request?.failedModel).toBe('gemini-3-pro-preview');
        expect(request?.isTerminalQuotaError).toBe(false);
        expect(request?.isModelNotFoundError).toBe(true);

        const message = request!.message;
        expect(message).toBe(
          `It seems like you don't have access to gemini-3-pro-preview.
Your admin might have disabled the access. Contact them to enable the Preview Release Channel.`,
        );

        // Simulate the user choosing to switch
        act(() => {
          result.current.handleProQuotaChoice('retry_always');
        });

        const intent = await promise!;
        expect(intent).toBe('retry_always');

        expect(result.current.proQuotaRequest).toBeNull();
      });

      it('should handle ModelNotFoundError with invalid model correctly', async () => {
        const { result } = await renderHook(() =>
          useQuotaAndFallback({
            config: mockConfig,
            historyManager: mockHistoryManager,
            userTier: UserTierId.FREE,
            setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
            onShowAuthSelection: mockOnShowAuthSelection,
            paidTier: null,
            settings: mockSettings,
          }),
        );

        const handler = setFallbackHandlerSpy.mock
          .calls[0][0] as FallbackModelHandler;

        let promise: Promise<FallbackIntent | null>;
        const error = new ModelNotFoundError('model not found', 404);

        act(() => {
          promise = handler('invalid-model', 'gemini-2.5-pro', error);
        });

        const request = result.current.proQuotaRequest;
        expect(request).not.toBeNull();
        expect(request?.failedModel).toBe('invalid-model');
        expect(request?.isModelNotFoundError).toBe(true);

        const message = request!.message;
        expect(message).toBe(
          `Model "invalid-model" was not found or is invalid.
/model to switch models.`,
        );

        act(() => {
          result.current.handleProQuotaChoice('retry_always');
        });

        const intent = await promise!;
        expect(intent).toBe('retry_always');
      });
    });
  });

  describe('G1 AI Credits Flow', () => {
    const mockPaidTier = {
      id: UserTierId.STANDARD,
      userTier: UserTierId.STANDARD,
      availableCredits: [
        {
          creditType: G1_CREDIT_TYPE,
          creditAmount: '100',
        },
      ],
    };

    beforeEach(() => {
      // 默认 to having credits
      vi.mocked(getG1CreditBalance).mockReturnValue(100);
    });

    it('should fall through to ProQuotaDialog if credits are already active (strategy=always)', async () => {
      // If shouldAutoUseCredits is 真, credits were already 活动 on the
      // 已失败 请求 — they didn't help. Fall through to ProQuotaDialog
      // so the user can downgrade to Flash instead of retrying infinitely.
      vi.mocked(shouldAutoUseCredits).mockReturnValue(true);

      const { result } = await renderHook(() =>
        useQuotaAndFallback({
          config: mockConfig,
          historyManager: mockHistoryManager,
          userTier: UserTierId.STANDARD,
          setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
          onShowAuthSelection: mockOnShowAuthSelection,
          paidTier: mockPaidTier,
          settings: mockSettings,
        }),
      );

      const handler = setFallbackHandlerSpy.mock
        .calls[0][0] as FallbackModelHandler;

      const error = new TerminalQuotaError(
        'pro quota',
        mockGoogleApiError,
        1000 * 60 * 5,
      );

      const intentPromise = handler(
        PREVIEW_GEMINI_MODEL,
        'gemini-flash',
        error,
      );

      // Since credits didn't help, the ProQuotaDialog 应该是 显示
      await waitFor(() => {
        expect(result.current.proQuotaRequest).not.toBeNull();
      });

      // Resolve it to 验证 the flow completes
      act(() => {
        result.current.handleProQuotaChoice('stop');
      });

      const intent = await intentPromise;
      expect(intent).toBe('stop');
    });

    it('should show overage menu if balance > 0 and not auto-using', async () => {
      vi.mocked(shouldAutoUseCredits).mockReturnValue(false);
      vi.mocked(shouldShowOverageMenu).mockReturnValue(true);

      const { result } = await renderHook(() =>
        useQuotaAndFallback({
          config: mockConfig,
          historyManager: mockHistoryManager,
          userTier: UserTierId.STANDARD,
          setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
          onShowAuthSelection: mockOnShowAuthSelection,
          paidTier: mockPaidTier,
          settings: mockSettings,
        }),
      );

      const handler = setFallbackHandlerSpy.mock
        .calls[0][0] as FallbackModelHandler;

      let promise: Promise<FallbackIntent | null>;
      act(() => {
        promise = handler(
          PREVIEW_GEMINI_MODEL,
          'gemini-flash',
          new TerminalQuotaError('pro quota', mockGoogleApiError),
        );
      });

      expect(result.current.overageMenuRequest).not.toBeNull();
      expect(result.current.overageMenuRequest?.creditBalance).toBe(100);
      expect(logBillingEvent).toHaveBeenCalled();

      // Simulate choosing "Use Credits"
      await act(async () => {
        result.current.handleOverageMenuChoice('use_credits');
        await promise!;
      });

      const intent = await promise!;
      expect(intent).toBe('retry_with_credits');
    });

    it('should handle use_fallback from overage menu', async () => {
      vi.mocked(shouldAutoUseCredits).mockReturnValue(false);
      vi.mocked(shouldShowOverageMenu).mockReturnValue(true);

      const { result } = await renderHook(() =>
        useQuotaAndFallback({
          config: mockConfig,
          historyManager: mockHistoryManager,
          userTier: UserTierId.STANDARD,
          setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
          onShowAuthSelection: mockOnShowAuthSelection,
          paidTier: mockPaidTier,
          settings: mockSettings,
        }),
      );

      const handler = setFallbackHandlerSpy.mock
        .calls[0][0] as FallbackModelHandler;

      let promise: Promise<FallbackIntent | null>;
      act(() => {
        promise = handler(
          PREVIEW_GEMINI_MODEL,
          'gemini-flash',
          new TerminalQuotaError('pro quota', mockGoogleApiError),
        );
      });

      // Simulate choosing "Switch to fallback"
      await act(async () => {
        result.current.handleOverageMenuChoice('use_fallback');
        await promise!;
      });

      const intent = await promise!;
      expect(intent).toBe('retry_always');
    });

    it('should show empty wallet menu if balance is 0', async () => {
      vi.mocked(getG1CreditBalance).mockReturnValue(0);
      vi.mocked(shouldAutoUseCredits).mockReturnValue(false);
      vi.mocked(shouldShowOverageMenu).mockReturnValue(false);
      vi.mocked(shouldShowEmptyWalletMenu).mockReturnValue(true);

      const { result } = await renderHook(() =>
        useQuotaAndFallback({
          config: mockConfig,
          historyManager: mockHistoryManager,
          userTier: UserTierId.STANDARD,
          setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
          onShowAuthSelection: mockOnShowAuthSelection,
          paidTier: { ...mockPaidTier, availableCredits: [] },
          settings: mockSettings,
        }),
      );

      const handler = setFallbackHandlerSpy.mock
        .calls[0][0] as FallbackModelHandler;

      let promise: Promise<FallbackIntent | null>;
      act(() => {
        promise = handler(
          PREVIEW_GEMINI_MODEL,
          'gemini-flash',
          new TerminalQuotaError('pro quota', mockGoogleApiError),
        );
      });

      expect(result.current.emptyWalletRequest).not.toBeNull();
      expect(logBillingEvent).toHaveBeenCalled();

      // Simulate choosing "停止"
      await act(async () => {
        result.current.handleEmptyWalletChoice('stop');
        await promise!;
      });

      const intent = await promise!;
      expect(intent).toBe('stop');
    });

    it('should add info message to history when get_credits is selected', async () => {
      vi.mocked(getG1CreditBalance).mockReturnValue(0);
      vi.mocked(shouldAutoUseCredits).mockReturnValue(false);
      vi.mocked(shouldShowOverageMenu).mockReturnValue(false);
      vi.mocked(shouldShowEmptyWalletMenu).mockReturnValue(true);

      const { result } = await renderHook(() =>
        useQuotaAndFallback({
          config: mockConfig,
          historyManager: mockHistoryManager,
          userTier: UserTierId.STANDARD,
          setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
          onShowAuthSelection: mockOnShowAuthSelection,
          paidTier: { ...mockPaidTier, availableCredits: [] },
          settings: mockSettings,
        }),
      );

      const handler = setFallbackHandlerSpy.mock
        .calls[0][0] as FallbackModelHandler;

      let promise: Promise<FallbackIntent | null>;
      act(() => {
        promise = handler(
          PREVIEW_GEMINI_MODEL,
          'gemini-flash',
          new TerminalQuotaError('pro quota', mockGoogleApiError),
        );
      });

      expect(result.current.emptyWalletRequest).not.toBeNull();

      // Simulate choosing "获取 AI Credits"
      await act(async () => {
        result.current.handleEmptyWalletChoice('get_credits');
        await promise!;
      });

      const intent = await promise!;
      expect(intent).toBe('stop');
      expect(mockHistoryManager.addItem).toHaveBeenCalledWith(
        expect.objectContaining({
          type: MessageType.INFO,
          text: expect.stringContaining('few minutes'),
        }),
        expect.any(Number),
      );
    });
  });

  describe('handleProQuotaChoice', () => {
    it('should do nothing if there is no pending pro quota request', async () => {
      const { result } = await renderHook(() =>
        useQuotaAndFallback({
          config: mockConfig,
          historyManager: mockHistoryManager,
          userTier: UserTierId.FREE,
          setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
          onShowAuthSelection: mockOnShowAuthSelection,
          paidTier: null,
          settings: mockSettings,
        }),
      );

      act(() => {
        result.current.handleProQuotaChoice('retry_later');
      });

      expect(mockHistoryManager.addItem).not.toHaveBeenCalled();
    });

    it('should resolve intent to "retry_later"', async () => {
      const { result } = await renderHook(() =>
        useQuotaAndFallback({
          config: mockConfig,
          historyManager: mockHistoryManager,
          userTier: UserTierId.FREE,
          setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
          onShowAuthSelection: mockOnShowAuthSelection,
          paidTier: null,
          settings: mockSettings,
        }),
      );

      const handler = setFallbackHandlerSpy.mock
        .calls[0][0] as FallbackModelHandler;
      let promise: Promise<FallbackIntent | null>;
      act(() => {
        promise = handler(
          'gemini-pro',
          'gemini-flash',
          new TerminalQuotaError('pro quota', mockGoogleApiError),
        );
      });

      act(() => {
        result.current.handleProQuotaChoice('retry_later');
      });

      const intent = await promise!;
      expect(intent).toBe('retry_later');
      expect(result.current.proQuotaRequest).toBeNull();
    });

    it('should resolve intent to "retry_always" and add info message on continue', async () => {
      const { result } = await renderHook(() =>
        useQuotaAndFallback({
          config: mockConfig,
          historyManager: mockHistoryManager,
          userTier: UserTierId.FREE,
          setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
          onShowAuthSelection: mockOnShowAuthSelection,
          paidTier: null,
          settings: mockSettings,
        }),
      );

      const handler = setFallbackHandlerSpy.mock
        .calls[0][0] as FallbackModelHandler;

      let promise: Promise<FallbackIntent | null>;
      act(() => {
        promise = handler(
          'gemini-pro',
          'gemini-flash',
          new TerminalQuotaError('pro quota', mockGoogleApiError),
        );
      });

      act(() => {
        result.current.handleProQuotaChoice('retry_always');
      });

      const intent = await promise!;
      expect(intent).toBe('retry_always');
      expect(result.current.proQuotaRequest).toBeNull();

      // 验证 quota 错误 标志 are 重置
      expect(mockSetModelSwitchedFromQuotaError).toHaveBeenCalledWith(false);
      expect(mockConfig.setQuotaErrorOccurred).toHaveBeenCalledWith(false);

      // 检查 for the "Switched to fallback model" 消息
      expect(mockHistoryManager.addItem).toHaveBeenCalledTimes(1);
      const lastCall = (mockHistoryManager.addItem as Mock).mock.calls[0][0];
      expect(lastCall.type).toBe(MessageType.INFO);
      expect(lastCall.text).toContain(
        'Switched to fallback model gemini-flash',
      );
    });

    it('should show a special message when falling back from the preview model', async () => {
      const { result } = await renderHook(() =>
        useQuotaAndFallback({
          config: mockConfig,
          historyManager: mockHistoryManager,
          userTier: UserTierId.FREE,
          setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
          onShowAuthSelection: mockOnShowAuthSelection,
          paidTier: null,
          settings: mockSettings,
        }),
      );

      const handler = setFallbackHandlerSpy.mock
        .calls[0][0] as FallbackModelHandler;
      let promise: Promise<FallbackIntent | null>;
      act(() => {
        promise = handler(
          PREVIEW_GEMINI_MODEL,
          DEFAULT_GEMINI_MODEL,
          new Error('preview model failed'),
        );
      });

      act(() => {
        result.current.handleProQuotaChoice('retry_always');
      });

      await promise!;

      expect(mockHistoryManager.addItem).toHaveBeenCalledTimes(1);
      const lastCall = (mockHistoryManager.addItem as Mock).mock.calls[0][0];
      expect(lastCall.type).toBe(MessageType.INFO);
      expect(lastCall.text).toContain(
        `Switched to fallback model gemini-2.5-pro`,
      );
    });

    it('should show a special message when falling back from the preview model, but do not show periodical check message for flash model fallback', async () => {
      const { result } = await renderHook(() =>
        useQuotaAndFallback({
          config: mockConfig,
          historyManager: mockHistoryManager,
          userTier: UserTierId.FREE,
          setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
          onShowAuthSelection: mockOnShowAuthSelection,
          paidTier: null,
          settings: mockSettings,
        }),
      );

      const handler = setFallbackHandlerSpy.mock
        .calls[0][0] as FallbackModelHandler;
      let promise: Promise<FallbackIntent | null>;
      act(() => {
        promise = handler(
          PREVIEW_GEMINI_MODEL,
          DEFAULT_GEMINI_FLASH_MODEL,
          new Error('preview model failed'),
        );
      });

      act(() => {
        result.current.handleProQuotaChoice('retry_always');
      });

      await promise!;

      expect(mockHistoryManager.addItem).toHaveBeenCalledTimes(1);
      const lastCall = (mockHistoryManager.addItem as Mock).mock.calls[0][0];
      expect(lastCall.type).toBe(MessageType.INFO);
      expect(lastCall.text).toContain(
        `Switched to fallback model gemini-2.5-flash`,
      );
    });
  });

  describe('Validation Handler', () => {
    let setValidationHandlerSpy: SpyInstance;

    beforeEach(() => {
      setValidationHandlerSpy = vi.spyOn(mockConfig, 'setValidationHandler');
    });

    it('should register a validation handler on initialization', async () => {
      await renderHook(() =>
        useQuotaAndFallback({
          config: mockConfig,
          historyManager: mockHistoryManager,
          userTier: UserTierId.FREE,
          setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
          onShowAuthSelection: mockOnShowAuthSelection,
          paidTier: null,
          settings: mockSettings,
        }),
      );

      expect(setValidationHandlerSpy).toHaveBeenCalledTimes(1);
      expect(setValidationHandlerSpy.mock.calls[0][0]).toBeInstanceOf(Function);
    });

    it('should set a validation request when handler is called', async () => {
      const { result } = await renderHook(() =>
        useQuotaAndFallback({
          config: mockConfig,
          historyManager: mockHistoryManager,
          userTier: UserTierId.FREE,
          setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
          onShowAuthSelection: mockOnShowAuthSelection,
          paidTier: null,
          settings: mockSettings,
        }),
      );

      const handler = setValidationHandlerSpy.mock.calls[0][0] as (
        validationLink?: string,
        validationDescription?: string,
        learnMoreUrl?: string,
      ) => Promise<'verify' | 'change_auth' | 'cancel'>;

      let promise: Promise<'verify' | 'change_auth' | 'cancel'>;
      act(() => {
        promise = handler(
          'https://示例.com/验证',
          'Please verify',
          'https://示例.com/help',
        );
      });

      const request = result.current.validationRequest;
      expect(request).not.toBeNull();
      expect(request?.validationLink).toBe('https://示例.com/验证');
      expect(request?.validationDescription).toBe('Please verify');
      expect(request?.learnMoreUrl).toBe('https://示例.com/help');

      // Simulate user choosing 验证
      act(() => {
        result.current.handleValidationChoice('verify');
      });

      const intent = await promise!;
      expect(intent).toBe('verify');
      expect(result.current.validationRequest).toBeNull();
    });

    it('should handle race conditions by returning cancel for subsequent requests', async () => {
      const { result } = await renderHook(() =>
        useQuotaAndFallback({
          config: mockConfig,
          historyManager: mockHistoryManager,
          userTier: UserTierId.FREE,
          setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
          onShowAuthSelection: mockOnShowAuthSelection,
          paidTier: null,
          settings: mockSettings,
        }),
      );

      const handler = setValidationHandlerSpy.mock.calls[0][0] as (
        validationLink?: string,
      ) => Promise<'verify' | 'change_auth' | 'cancel'>;

      let promise1: Promise<'verify' | 'change_auth' | 'cancel'>;
      act(() => {
        promise1 = handler('https://示例.com/verify1');
      });

      const firstRequest = result.current.validationRequest;
      expect(firstRequest).not.toBeNull();

      let result2: 'verify' | 'change_auth' | 'cancel';
      await act(async () => {
        result2 = await handler('https://示例.com/verify2');
      });

      // The 锁定 should have 已停止 the second 请求
      expect(result2!).toBe('cancel');
      expect(result.current.validationRequest).toBe(firstRequest);

      // 完整 the 第一个 请求
      act(() => {
        result.current.handleValidationChoice('verify');
      });

      const intent1 = await promise1!;
      expect(intent1).toBe('verify');
      expect(result.current.validationRequest).toBeNull();
    });

    it('should call onShowAuthSelection when change_auth is chosen', async () => {
      const { result } = await renderHook(() =>
        useQuotaAndFallback({
          config: mockConfig,
          historyManager: mockHistoryManager,
          userTier: UserTierId.FREE,
          setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
          onShowAuthSelection: mockOnShowAuthSelection,
          paidTier: null,
          settings: mockSettings,
        }),
      );

      const handler = setValidationHandlerSpy.mock.calls[0][0] as (
        validationLink?: string,
      ) => Promise<'verify' | 'change_auth' | 'cancel'>;

      let promise: Promise<'verify' | 'change_auth' | 'cancel'>;
      act(() => {
        promise = handler('https://示例.com/验证');
      });

      act(() => {
        result.current.handleValidationChoice('change_auth');
      });

      const intent = await promise!;
      expect(intent).toBe('change_auth');

      expect(mockOnShowAuthSelection).toHaveBeenCalledTimes(1);
    });

    it('should call onShowAuthSelection when cancel is chosen', async () => {
      const { result } = await renderHook(() =>
        useQuotaAndFallback({
          config: mockConfig,
          historyManager: mockHistoryManager,
          userTier: UserTierId.FREE,
          setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
          onShowAuthSelection: mockOnShowAuthSelection,
          paidTier: null,
          settings: mockSettings,
        }),
      );

      const handler = setValidationHandlerSpy.mock.calls[0][0] as (
        validationLink?: string,
      ) => Promise<'verify' | 'change_auth' | 'cancel'>;

      let promise: Promise<'verify' | 'change_auth' | 'cancel'>;
      act(() => {
        promise = handler('https://示例.com/验证');
      });

      act(() => {
        result.current.handleValidationChoice('cancel');
      });

      const intent = await promise!;
      expect(intent).toBe('cancel');

      expect(mockOnShowAuthSelection).toHaveBeenCalledTimes(1);
    });

    it('should do nothing if handleValidationChoice is called without pending request', async () => {
      const { result } = await renderHook(() =>
        useQuotaAndFallback({
          config: mockConfig,
          historyManager: mockHistoryManager,
          userTier: UserTierId.FREE,
          setModelSwitchedFromQuotaError: mockSetModelSwitchedFromQuotaError,
          onShowAuthSelection: mockOnShowAuthSelection,
          paidTier: null,
          settings: mockSettings,
        }),
      );

      act(() => {
        result.current.handleValidationChoice('verify');
      });

      expect(mockHistoryManager.addItem).not.toHaveBeenCalled();
    });
  });
});
