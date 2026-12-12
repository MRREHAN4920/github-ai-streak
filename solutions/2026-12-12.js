/**
 * Creates a reactive state holder with fine-grained subscription capabilities.
 * Allows components or functions to subscribe to specific nested property paths
 * and only execute listeners when those exact paths change.
 */
function createStore(initialState = {}) {
  let state = initialState;
  const listeners = new Map();

  function getNestedValue(obj, path) {
    return path.reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);
  }

  function setNestedValue(obj, path, value) {
    if (path.length === 0) return value;
    const [head, ...rest] = path;
    const clone = Array.isArray(obj) ? [...obj] : { ...obj };
    clone[head] = setNestedValue(obj[head] || {}, rest, value);
    return clone;
  }

  return {
    getState() {
      return state;
    },
    
    get(pathString) {
      const path = pathString.split('.');
      return getNestedValue(state, path);
    },

    set(pathString, value) {
      const path = pathString.split('.');
      const oldValue = getNestedValue(state, path);
      
      if (oldValue === value) return;

      state = setNestedValue(state, path, value);

      // Trigger exact path listeners and broader parent listeners
      listeners.forEach((callbacks, subscribedPath) => {
        if (pathString.startsWith(subscribedPath) || subscribedPath.startsWith(pathString)) {
          const newValue = getNestedValue(state, subscribedPath.split('.'));
          callbacks.forEach(cb => cb(newValue, oldValue));
        }
      });
    },

    subscribe(pathString, callback) {
      if (!listeners.has(pathString)) {
        listeners.set(pathString, new Set());
      }
      listeners.get(pathString).add(callback);

      // Return unsubscribe function
      return () => {
        const callbacks = listeners.get(pathString);
        if (callbacks) {
          callbacks.delete(callback);
          if (callbacks.size === 0) listeners.delete(pathString);
        }
      };
    }
  };
}

/*
// Usage Example:

const store = createStore({
  user: { name: 'Alice', settings: { theme: 'dark' } }
});

// Subscribe to changes specifically on user's theme
const unsubscribe = store.subscribe('user.settings.theme', (newTheme, oldTheme) => {
  console.log(`Theme changed from ${oldTheme} to ${newTheme}`);
});

store.set('user.settings.theme', 'light'); 
// Output: Theme changed from dark to light

store.set('user.name', 'Bob'); 
// No console output because 'user.settings.theme' did not change

unsubscribe();
*/
