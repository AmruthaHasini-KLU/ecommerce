import { useEffect, useMemo, useRef, useState } from 'react';
import { throttle } from '../utils/throttle';

/**
 * Returns a throttled callback that fires at most once per `interval` ms.
 */
export function useThrottledCallback(callback, interval = 250) {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const throttledFn = useMemo(
    () =>
      throttle((...args) => {
        callbackRef.current(...args);
      }, interval),
    [interval]
  );

  useEffect(() => {
    return () => {
      throttledFn.cancel();
    };
  }, [throttledFn]);

  return throttledFn;
}

/**
 * Tracks window scroll metrics (scrollY, progress 0-100, pastThreshold)
 * with throttling so scroll listeners fire at most once every `interval` ms.
 */
export function useThrottle(interval = 250) {
  const [scrollState, setScrollState] = useState({
    scrollY: 0,
    progress: 0,
    rawCount: 0,
    throttledCount: 0,
  });
  const rawCounterRef = useRef(0);
  const throttledCounterRef = useRef(0);

  const handleThrottledScroll = useThrottledCallback(() => {
    throttledCounterRef.current += 1;
    const scrollY = window.scrollY || 0;
    const maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    const progress = Math.min(100, Math.max(0, (scrollY / maxScroll) * 100));

    setScrollState({
      scrollY,
      progress,
      rawCount: rawCounterRef.current,
      throttledCount: throttledCounterRef.current,
    });
  }, interval);

  useEffect(() => {
    const onScroll = () => {
      rawCounterRef.current += 1;
      handleThrottledScroll();
    };

    // Sync initial state on mount
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', handleThrottledScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', handleThrottledScroll);
    };
  }, [handleThrottledScroll]);

  return scrollState;
}
