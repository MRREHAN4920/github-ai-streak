/**
 * A utility function that creates a debounced version of an async function
 * while maintaining the ability to await the latest invocation's result.
 * Unlike standard debounce, it returns a promise that resolves with the 
 * return value of the delayed function call.
 * 
 * @param {Function} fn - The asynchronous function to debounce.
 * @param {number} delay - The delay in milliseconds.
 * @returns {Function} A debounced wrapper returning a Promise.
 */
function debounceAsync(fn, delay) {
  let timeoutId = null;
  let currentPromiseResolvers = [];

  return function (...args) {
    return new Promise((resolve, reject) => {
      // Clear the previous timeout
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      // Push resolvers to the queue for the current burst
      currentPromiseResolvers.push({ resolve, reject });

      timeoutId = setTimeout(async () => {
        const resolvers = currentPromiseResolvers;
        currentPromiseResolvers = [];
        timeoutId = null;

        try {
          const result = await fn.apply(this, args);
          resolvers.forEach(r => r.resolve(result));
        } catch (error) {
          resolvers.forEach(r => r.reject(error));
        }
      }, delay);
    });
  };
}

// Usage Example:
// const fetchSearchResults = debounceAsync(async (query) => {
//   const response = await fetch(`/api/search?q=${query}`);
//   return response.json();
// }, 300);
// 
// // Typing rapidly: 'r', 're', 'rea', 'react'
// fetchSearchResults('r').catch(() => {}); // Cancelled/superseded implicitly
// fetchSearchResults('re').catch(() => {}); // Cancelled/superseded implicitly
// fetchSearchResults('react').then(data => console.log(data)); // Only this one executes
