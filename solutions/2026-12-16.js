/**
 * Creates a debounced function that delays invoking the provided function 
 * until after the specified wait time has elapsed since the last time it was invoked.
 * It also includes a `cancel` method to clear any pending timeouts and a 
 * `flush` method to immediately execute the pending invocation if any exists.
 * 
 * @param {Function} func - The function to debounce.
 * @param {number} wait - The number of milliseconds to delay.
 * @returns {Function} - Returns the new debounced function with .cancel() and .flush() attached.
 */
function createAdvancedDebounce(func, wait) {
  let timeoutId = null;
  let lastArgs = null;
  let lastThis = null;
  let result = null;

  const invoke = () => {
    const args = lastArgs;
    const context = lastThis;
    timeoutId = null;
    lastArgs = null;
    lastThis = null;
    result = func.apply(context, args);
    return result;
  };

  const debounced = function(...args) {
    lastArgs = args;
    lastThis = this;

    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(invoke, wait);
    return result;
  };

  debounced.cancel = function() {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }
    timeoutId = null;
    lastArgs = null;
    lastThis = null;
  };

  debounced.flush = function() {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      return invoke();
    }
    return result;
  };

  return debounced;
}

/*
// Usage Example:

const handleSearchInput = createAdvancedDebounce((query) => {
  console.log(`Fetching results for: ${query}`);
}, 300);

// Simulating rapid user input
handleSearchInput('j');
handleSearchInput('ja');
handleSearchInput('jav');
handleSearchInput('javascript');

// If the user submits immediately before the 300ms wait time finishes:
// handleSearchInput.flush();

// If the component unmounts and you need to clear the pending timeout:
// handleSearchInput.cancel();
*/
