/**
 * Creates a debounced function that delays invoking the provided function 
 * until after the specified wait time has elapsed since the last time it was invoked,
 * with an optional leading-edge execution and a cancel method.
 */
function createDebounce(fn, wait = 300, options = { leading: false }) {
  let timeoutId = null;
  let lastArgs = null;
  let lastThis = null;
  let result = null;

  function debounced(...args) {
    lastArgs = args;
    lastThis = this;

    return new Promise((resolve) => {
      const isLeading = options.leading && !timeoutId;

      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      timeoutId = setTimeout(() => {
        timeoutId = null;
        if (!options.leading) {
          result = fn.apply(lastThis, lastArgs);
          resolve(result);
        }
      }, wait);

      if (isLeading) {
        result = fn.apply(lastThis, lastArgs);
        resolve(result);
      }
    });
  }

  debounced.cancel = function() {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    lastArgs = null;
    lastThis = null;
  };

  return debounced;
}

/*
// Usage Example:

const handleSearch = createDebounce(async (query) => {
  const response = await fetch(`https://api.example.com/search?q=${query}`);
  return response.json();
}, 500);

// Triggering the debounced function
handleSearch('javascript').then(console.log);
handleSearch('javascript utility').then(console.log); // This call cancels the previous timer

// To cancel pending executions manually if needed:
// handleSearch.cancel();
*/
