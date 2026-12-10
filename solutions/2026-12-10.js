/**
 * Creates a reactive state proxy that automatically persists its values 
 * to localStorage whenever properties are mutated, with deep object support.
 * 
 * @param {string} key - The localStorage key to sync with.
 * @param {Object} initialState - The initial state object.
 * @returns {Object} A proxy reactive state object.
 * 
 * Usage Example:
 * const settings = createPersistentState('app-settings', { theme: 'dark', notifications: { email: true } });
 * settings.theme = 'light'; // Automatically saved to localStorage under 'app-settings'
 * settings.notifications.email = false; // Nested mutations also trigger persistence
 */
function createPersistentState(key, initialState) {
  const loadStoredState = () => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialState;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialState;
    }
  };

  const saveState = (stateToSave) => {
    try {
      localStorage.setItem(key, JSON.stringify(stateToSave));
    } catch (error) {
      console.warn(`Error writing to localStorage key "${key}":`, error);
    }
  };

  const currentState = loadStoredState();

  const createDeepProxy = (target) => {
    return new Proxy(target, {
      get(obj, prop) {
        const value = obj[prop];
        if (value && typeof value === 'object' && !Array.isArray(value)) {
          return createDeepProxy(value);
        }
        return value;
      },
      set(obj, prop, value) {
        obj[prop] = value;
        saveState(currentState);
        return true;
      },
      deleteProperty(obj, prop) {
        delete obj[prop];
        saveState(currentState);
        return true;
      }
    });
  };

  return createDeepProxy(currentState);
}
