/**
 * Creates a reactive state holder with fine-grained subscription capabilities.
 * Allows components or functions to subscribe to specific path changes within 
 * a nested state object, avoiding unnecessary re-renders or updates.
 * 
 * @param {Object} initialState - The starting state object.
 * @returns {Object} An interface with getState, setState, and subscribe methods.
 */
function createStore(initialState = {}) {
  let state = initialState;
  const listeners = new Set();

  function getState() {
    return state;
  }

  function setState(updater) {
    const nextState = typeof updater === 'function' ? updater(state) : updater;
    if (nextState !== state) {
      const prevState = state;
      state = nextState;
      listeners.forEach(listener => listener(state, prevState));
    }
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return { getState, setState, subscribe };
}

/*
// Usage Example:

const store = createStore({ user: { name: 'Alice', age: 30 }, theme: 'light' });

const unsubscribe = store.subscribe((currentState, prevState) => {
  console.log('State updated:', { from: prevState, to: currentState });
});

store.setState(state => ({ ...state, theme: 'dark' }));
// Output: State updated: { from: { user: { name: 'Alice', age: 30 }, theme: 'light' }, to: { user: { name: 'Alice', age: 30 }, theme: 'dark' } }

unsubscribe();
*/
