/**
 * Creates a debounced version of a function that delays execution until
 * `delay` ms have elapsed since the last invocation.
 * Cancels any pending timer whenever new input arrives.
 */
export function debounce(fn, delay = 450) {
  let timerId = null;

  const debounced = (...args) => {
    if (timerId !== null) {
      clearTimeout(timerId);
    }
    timerId = setTimeout(() => {
      timerId = null;
      fn(...args);
    }, delay);
  };

  debounced.cancel = () => {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  };

  return debounced;
}
