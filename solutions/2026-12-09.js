/**
 * Creates a debounced function that delays invoking the provided function 
 * until after the specified wait time has elapsed since the last time it was invoked,
 * with an optional leading-edge execution and a cancel method.
 * 
 * @param {Function} func - The function to debounce.
 * @param {number} wait - The number of milliseconds to delay.
 * @param {Object} [options={}] - The options object.
 * @param {boolean} [options.leading=false] - Specify invoking on the leading edge of the timeout.
 * @returns {Function} Returns the new debounced function with a .cancel() method.
 */
function debounce(func, wait, options = {}) {
  let timeoutId = null;
  let lastArgs = null;
  let lastThis = null;
  let result;
  let lastCallTime = null;

  const leading = !!options.leading;

  function invokeFunction(time) {
    const args = lastArgs;
    const thisArg = lastThis;

    lastArgs = lastThis = null;
    lastCallTime = time;
    result = func.apply(thisArg, args);
    return result;
  }

  function startTimer(pendingFunc, waitTime) {
    return setTimeout(pendingFunc, waitTime);
  }

  function remainingWait(time) {
    const timeSinceLastCall = time - lastCallTime;
    const waitRemaining = wait - timeSinceLastCall;
    return waitRemaining;
  }

  function shouldInvoke(time) {
    return (lastCallTime === null || (time - lastCallTime >= wait));
  }

  function timerExpired() {
    const time = Date.now();
    if (shouldInvoke(time)) {
      return trailingEdge(time);
    }
    timeoutId = startTimer(timerExpired, remainingWait(time));
  }

  function trailingEdge(time) {
    timeoutId = null;
    if (lastArgs) {
      return invokeFunction(time);
    }
    lastArgs = lastThis = null;
    return result;
  }

  function cancel() {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }
    lastCallTime = null;
    timeoutId = lastArgs = lastThis = null;
  }

  function debounced(...args) {
    const time = Date.now();
    const isInvoking = shouldInvoke(time);

    lastArgs = args;
    lastThis = this;
    lastCallTime = time;

    if (isInvoking) {
      if (timeoutId === null && leading) {
        timeoutId = startTimer(timerExpired, wait);
        return invokeFunction(time);
      }
    }

    if (timeoutId === null) {
      timeoutId = startTimer(timerExpired, wait);
    }

    return result;
  }

  debounced.cancel = cancel;
  return debounced;
}

// Usage Example:
// const handleSearchInput = debounce((query) => {
//   console.log('Fetching results for:', query);
// }, 300, { leading: true });
// 
// window.addEventListener('input', (e) => handleSearchInput(e.target.value));
// // To cancel the debounced call manually:
// // handleSearchInput.cancel();
