/**
 * Creates a throttled version of a function that executes at most once
 * every `interval` ms. Supports leading and trailing execution so final
 * UI positions (like scroll end or back-to-top state) stay accurate.
 */
export function throttle(fn, interval = 250, { leading = true, trailing = true } = {}) {
  let lastExecTime = 0;
  let timerId = null;
  let lastArgs = null;

  const invoke = (args) => {
    lastExecTime = Date.now();
    fn(...args);
  };

  const throttled = (...args) => {
    const now = Date.now();
    if (!lastExecTime && !leading) {
      lastExecTime = now;
    }

    const remaining = interval - (now - lastExecTime);
    lastArgs = args;

    if (remaining <= 0 || remaining > interval) {
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
      invoke(args);
    } else if (trailing && timerId === null) {
      timerId = setTimeout(() => {
        timerId = null;
        if (lastArgs) {
          invoke(lastArgs);
          lastArgs = null;
        }
      }, remaining);
    }
  };

  throttled.cancel = () => {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
    lastArgs = null;
    lastExecTime = 0;
  };

  return throttled;
}
