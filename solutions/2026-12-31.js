/**
 * A utility function that creates a debounced version of an asynchronous function 
 * which also returns a Promise. It automatically cancels previous pending executions 
 * and handles race conditions, making it ideal for typeahead search inputs or API auto-saves.
 * 
 * @param {Function} fn - The async function to debounce.
 * @param {number} delay - The debounce delay in milliseconds.
 * @returns {Function} A debounced function that returns a Promise.
 */
function debounceAsync(fn, delay) {
  let timeoutId = null;
  let currentReject = null;

  return function (...args) {
    return new Promise((resolve, reject) => {
      // If there's a previous pending execution, reject its promise to prevent dangling states
      if (currentReject) {
        currentReject(new Error('Debounced execution cancelled'));
      }

      clearTimeout(timeoutId);
      currentReject = reject;

      timeoutId = setTimeout(async () => {
        try {
          const result = await fn.apply(this, args);
          resolve(result);
        } catch (error) {
          reject(error);
        } finally {
          currentReject = null;
          timeoutId = null;
        }
      }, delay);
    });
  };
}

/*
// Usage Example:

const searchApi = async (query) => {
  const response = await fetch(`https://api.example.com/search?q=${query}`);
  return response.json();
};

const debouncedSearch = debounceAsync(searchApi, 300);

// Typing rapidly: 'j', 'ja', 'jas', 'javas'
debouncedSearch('j').catch(err => console.log(err.message)); // Cancelled
debouncedSearch('ja').catch(err => console.log(err.message)); // Cancelled
debouncedSearch('jas').catch(err => console.log(err.message)); // Cancelled
debouncedSearch('javas')
  .then(data => console.log('Search results:', data))
  .catch(err => console.error(err));
*/
