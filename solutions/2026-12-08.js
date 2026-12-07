/**
 * Creates a reactive state holder with fine-grained subscription capabilities.
 * Allows components or functions to subscribe to changes on specific nested paths
 * using dot notation, minimizing unnecessary re-renders or updates.
 */
function createStore(initialState = {}) {
  let state = initialState;
  const listeners = new Map();

  function get(path, obj = state) {
    if (!path) return obj;
    return path.split('.').reduce((acc, part) => acc && acc[part], obj);
  }

  return {
    getState: () => state,
    
    // Get value by dot notation path (e.g., "user.profile.name")
    get: (path) => get(path),

    // Update state and notify listeners subscribed to affected paths
    set: (path, value) => {
      const keys = path.split('.');
      const updateNested = (obj, idx) => {
        if (idx === keys.length) return value;
        const key = keys[idx];
        return {
          ...obj,
          [key]: updateNested(obj[key] || {}, idx + 1)
        };
      };

      state = updateNested(state, 0);

      // Trigger exact path listeners and parent path listeners
      let currentPath = '';
      keys.forEach((key) => {
        currentPath = currentPath ? `${currentPath}.${key}` : key;
        if (listeners.has(currentPath)) {
          listeners.get(currentPath).forEach(callback => callback(get(currentPath), state));
        }
      });
    },

    // Subscribe to changes on a specific path
    subscribe: (path, callback) => {
      if (!listeners.has(path)) {
        listeners.set(path, new Set());
      }
      listeners.get(path).add(callback);

      // Return unsubscribe function
      return () => {
        const pathListeners = listeners.get(path);
        if (pathListeners) {
          pathListeners.delete(callback);
          if (pathListeners.size === 0) listeners.delete(path);
        }
      };
    }
  };
}

/*
// Usage Example:

const store = createStore({
  user: { name: 'Alice', settings: { theme: 'dark' } },
  posts: []
});

// Subscribe only to changes within user.settings
const unsubscribe = store.subscribe('user.settings', (settings) => {
  console.log('Settings updated:', settings);
});

store.set('user.settings.theme', 'light'); 
// Logs: "Settings updated: { theme: 'light' }"

unsubscribe();
*/
