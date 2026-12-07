'use client';

import { useEffect } from 'react';
import { useStoreNetwork } from '@repo/store';

interface UseProviderNetworkOptions {
  /** Endpoint to probe for real reachability (same-origin recommended to avoid CORS) */
  probeUrl?: string;
  /** Interval in ms between periodic checks while the tab is visible */
  intervalMs?: number;
  /** Request timeout in ms before counting a probe as failed */
  timeoutMs?: number;
  /** Number of consecutive failed probes required before marking offline */
  failureThreshold?: number;
}

export const useProviderNetwork = ({
  probeUrl = 'https://cloudflare.com/cdn-cgi/trace',
  intervalMs = 30_000,
  timeoutMs = 5_000,
  failureThreshold = 2,
}: UseProviderNetworkOptions = {}) => {
  const setOnlineStatus = useStoreNetwork((state) => state.setOnlineStatus);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
      return;
    }

    let isDisposed = false;
    let activeController: AbortController | null = null;
    let intervalId: number | null = null;
    let consecutiveFailures = 0;
    let isFirstCheck = true;

    const recordFailure = () => {
      consecutiveFailures += 1;
      // On initial mount or once threshold is reached, mark offline
      if (isFirstCheck || consecutiveFailures >= failureThreshold) {
        setOnlineStatus(false);
      }
      isFirstCheck = false;
    };

    const recordSuccess = () => {
      consecutiveFailures = 0;
      isFirstCheck = false;
      setOnlineStatus(true);
    };

    const checkReachability = async () => {
      if (document.visibilityState === 'hidden') {
        return;
      }

      // Browser already reports no network interface
      if (!navigator.onLine) {
        consecutiveFailures = failureThreshold;
        isFirstCheck = false;
        if (!isDisposed) setOnlineStatus(false);
        return;
      }

      activeController?.abort();
      const controller = new AbortController();
      activeController = controller;

      let didTimeout = false;
      const timeoutId = window.setTimeout(() => {
        didTimeout = true;
        controller.abort();
      }, timeoutMs);

      try {
        const separator = probeUrl.includes('?') ? '&' : '?';
        const url = `${probeUrl}${separator}_t=${Date.now()}`;

        const response = await fetch(url, {
          method: 'GET',
          cache: 'no-store',
          signal: controller.signal,
        });

        if (response.ok) {
          recordSuccess();
        } else {
          recordFailure();
        }
      } catch {
        window.clearTimeout(timeoutId);
        if (isDisposed) return;

        // Ignore aborts caused by a newer check or cleanup; count real errors and timeouts
        if (!controller.signal.aborted || didTimeout) {
          recordFailure();
        }
      }
    };

    const startPolling = () => {
      if (intervalId !== null) return;
      intervalId = window.setInterval(() => {
        void checkReachability();
      }, intervalMs);
    };

    const stopPolling = () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        stopPolling();
        activeController?.abort();
      } else {
        // Tab became active again: probe immediately and resume polling
        void checkReachability();
        startPolling();
      }
    };

    const handleOnline = () => {
      consecutiveFailures = 0;
      setOnlineStatus(true);
      void checkReachability();
    };

    const handleOffline = () => {
      activeController?.abort();
      consecutiveFailures = failureThreshold;
      isFirstCheck = false;
      setOnlineStatus(false);
    };

    // Initial check & start polling if tab is currently visible
    if (document.visibilityState !== 'hidden') {
      void checkReachability();
      startPolling();
    }

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      isDisposed = true;
      activeController?.abort();
      stopPolling();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [setOnlineStatus, probeUrl, intervalMs, timeoutMs, failureThreshold]);
};
