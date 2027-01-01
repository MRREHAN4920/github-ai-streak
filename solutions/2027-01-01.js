/**
 * Creates a debounced function that delays invoking the provided function 
 * until after the specified wait time has elapsed since the last time it was invoked,
 * with an added 'flush' method to immediately execute any pending invocation.
 * 
 * @param {Function} func - The function to debounce.
 * @param {number} wait - The number of milliseconds to delay.
 * @returns {Function} Returns the new debounced function with a .flush() method.
 * 
 * @example
 * const save = debounce((data) => api.save(data), 1000);
 * window.addEventListener('resize', () => save(window.innerWidth));
 * // Force immediate execution before unmounting:
 * save.flush();
 */
function debounceWithFlush(func, wait) {
  let timeoutId = null;
  let lastArgs = null;
  let lastThis = null;

  const debounced = function(...args) {
    lastArgs = args;
    lastThis = this;

    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      const result = func.apply(lastThis, lastArgs);
      timeoutId = null;
      lastArgs = null;
      lastThis = null;
      return result;
    }, wait);
  };

  debounced.flush = function() {
    if (timeoutId) {
      clearTimeout(timeoutId);
      const result = func.apply(lastThis, lastArgs);
      timeoutId = null;
      lastArgs = null;
      lastThis = null;
      return result;
    }
  };

  return debounced;
}
