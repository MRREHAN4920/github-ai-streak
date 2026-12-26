/**
 * Creates a reactive state holder with fine-grained subscription capabilities.
 * Unlike standard useState, this allows subscribing to specific nested property paths
 * and derived values without triggering unnecessary re-renders of the whole state tree.
 */
function createStore(initialState) {
  let state = initialState;
  const listeners = new Map();

  function getState() {
    return state;
  }

  function setState(updater) {
    const nextState = typeof updater === 'function' ? updater(state) : updater;
    if (nextState === state) return;

    const prevState = state;
    state = nextState;

    listeners.forEach((callbacks, selector) => {
      const prevVal = selector(prevState);
      const nextVal = selector(state);
      if (prevVal !== nextVal) {
        callbacks.forEach(cb => cb(nextVal, prevVal));
      }
    });
  }

  function subscribe(selector, callback) {
    if (!listeners.has(selector)) {
      listeners.set(selector, new Set());
    }
    listeners.get(selector).add(callback);

    // Return unsubscribe function
    return () => {
      const callbacks = listeners.get(selector);
      if (callbacks) {
        callbacks.delete(callback);
        if (callbacks.size === 0) {
          listeners.delete(selector);
        }
      }
    };
  }

  return { getState, setState, subscribe };
}

/*
// Usage Example:

const store = createStore({ user: { name: 'Alice', age: 30 }, theme: 'dark' });

// Subscribe only to changes in the user's name
const unsubscribe = store.subscribe(
  (state) => state.user.name,
  (newName, oldName) => console.log(`Name changed from ${oldName} to ${newName}`)
);

// This will trigger the listener because the name changed
store.setState(state => ({
  ...state,
  user: { ...state.user, name: 'Alicia' }
}));
// Output: Name changed from Alice to Alicia

// This will NOT trigger the listener because user.name remains 'Alicia'
store.setState(state => ({
  ...state,
  theme: 'light'
}));

unsubscribe();
*/
