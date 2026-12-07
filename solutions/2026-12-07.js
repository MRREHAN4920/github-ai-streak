/**
 * Creates a debounced function that delays invoking the provided function 
 * until after the specified wait time has elapsed since the last time it was invoked,
 * with an added 'flush' method to immediately execute any pending invocation.
 */
function createDebounce(fn, delay) {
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
      fn.apply(lastThis, lastArgs);
      timeoutId = null;
      lastArgs = null;
      lastThis = null;
    }, delay);
  };

  debounced.flush = function() {
    if (timeoutId) {
      clearTimeout(timeoutId);
      fn.apply(lastThis, lastArgs);
      timeoutId = null;
      lastArgs = null;
      lastThis = null;
    }
  };

  debounced.cancel = function() {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
      lastArgs = null;
      lastThis = null;
    }
  };

  return debounced;
}

// Usage Example:
// const saveDraft = createDebounce((text) => {
//   console.log('Saving draft:', text);
// }, 1000);
// 
// saveDraft('Hello');
// saveDraft('Hello World'); // Resets the 1s timer
// 
// // Force execution immediately before unmounting or navigating away
// saveDraft.flush();
