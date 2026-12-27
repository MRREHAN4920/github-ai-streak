/**
 * Creates a reactive state proxy with built-in path-based subscriptions.
 * Allows components or logic to listen for changes at specific nested properties.
 * 
 * @param {Object} initialState - The starting state object.
 * @returns {Object} An array containing [proxyState, subscribeFunction]
 */
function createStore(initialState) {
  const listeners = new Map();

  const notify = (path, value, oldValue) => {
    listeners.forEach((callback, listenerPath) => {
      if (path === listenerPath || path.startsWith(listenerPath + '.') || listenerPath.startsWith(path + '.')) {
        callback(value, oldValue, path);
      }
    });
  };

  const createProxy = (target, path = '') => {
    return new Proxy(target, {
      get(obj, prop) {
        if (typeof prop !== 'string') return obj[prop];
        const currentPath = path ? `${path}.${prop}` : prop;
        const value = obj[prop];
        
        if (value && typeof value === 'object') {
          return createProxy(value, currentPath);
        }
        return value;
      },
      set(obj, prop, value) {
        if (typeof prop !== 'string') return Reflect.set(obj, prop, value);
        const currentPath = path ? `${path}.${prop}` : prop;
        const oldValue = obj[prop];
        
        if (oldValue === value) return true;
        
        const success = Reflect.set(obj, prop, value);
        if (success) {
          notify(currentPath, value, oldValue);
        }
        return success;
      }
    });
  };

  const subscribe = (path, callback) => {
    if (!listeners.has(path)) {
      listeners.set(path, new Set());
    }
    listeners.get(path).add(callback);
    
    return () => {
      const pathListeners = listeners.get(path);
      if (pathListeners) {
        pathListeners.delete(callback);
        if (pathListeners.size === 0) listeners.delete(path);
      }
    };
  };

  return [createProxy(initialState), subscribe];
}

/*
// Usage Example:

const [state, subscribe] = createStore({
  user: { name: 'Alice', age: 30 },
  settings: { theme: 'dark' }
});

// Subscribe to deep property changes
const unsubscribe = subscribe('user.name', (newValue, oldValue) => {
  console.log(`Name changed from ${oldValue} to ${newValue}`);
});

state.user.name = 'Bob'; 
// Output: Name changed from Alice to Bob

unsubscribe();
*/
