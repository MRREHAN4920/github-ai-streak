/**
 * Creates a reactive state holder with fine-grained subscription capabilities.
 * Unlike standard React state, this utility can be used standalone in vanilla JS 
 * or framework-agnostic modules to sync state across disparate UI components.
 * 
 * @param {any} initialValue - The starting value of the state.
 * @returns {Object} An API with get, set, and subscribe methods.
 */
function createStore(initialValue) {
  let state = initialValue;
  const listeners = new Set();

  return {
    get: () => state,
    set: (newValue) => {
      const nextState = typeof newValue === 'function' ? newValue(state) : newValue;
      if (!Object.is(state, nextState)) {
        state = nextState;
        listeners.forEach(listener => listener(state));
      }
    },
    subscribe: (listener) => {
      listeners.add(listener);
      // Return an unsubscribe function
      return () => listeners.delete(listener);
    }
  };
}

/*
// Usage Example:

const themeStore = createStore('light');

// Subscribe to changes
const unsubscribe = themeStore.subscribe((newTheme) => {
  console.log(`Theme updated to: ${newTheme}`);
});

console.log(themeStore.get()); // Output: light

// Update state
themeStore.set('dark'); // Output: Theme updated to: dark

// Update using a transformer function
themeStore.set(current => current === 'dark' ? 'light' : 'dark'); // Output: Theme updated to: light

// Stop listening
unsubscribe();
themeStore.set('dark'); // State changes, but no console log fires
*/
