/**
 * Creates a reactive state proxy that automatically persists its values 
 * to localStorage whenever properties are mutated, and optionally syncs 
 * across different browser tabs via the 'storage' event.
 * 
 * @param {string} key - The localStorage key to persist the state under.
 * @param {Object} initialState - The default state object if none exists in storage.
 * @param {boolean} [syncTabs=true] - Whether to sync state changes across tabs.
 * @returns {Proxy} A reactive proxy representing the persistent state.
 */
function createPersistentState(key, initialState, syncTabs = true) {
  // Load existing data from localStorage or fallback to initialState
  const stored = localStorage.getItem(key);
  const data = stored ? JSON.parse(stored) : { ...initialState };

  const proxy = new Proxy(data, {
    set(target, property, value) {
      target[property] = value;
      localStorage.setItem(key, JSON.stringify(target));
      return true;
    },
    deleteProperty(target, property) {
      if (property in target) {
        delete target[property];
        localStorage.setItem(key, JSON.stringify(target));
        return true;
      }
      return false;
    }
  });

  if (syncTabs && typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
      if (event.key === key && event.newValue) {
        const newState = JSON.parse(event.newValue);
        // Update internal target keys without breaking proxy reference
        Object.keys(proxy).forEach(k => delete proxy[k]);
        Object.assign(proxy, newState);
      }
    });
  }

  return proxy;
}

/*
// Usage Example:
const userPreferences = createPersistentState('user_prefs', { 
  theme: 'dark', 
  notifications: true 
});

// Mutating state automatically saves to localStorage and syncs across tabs
userPreferences.theme = 'light'; 
console.log(userPreferences.theme); // 'light'

// Deleting a property also updates persistence
delete userPreferences.notifications;
*/
