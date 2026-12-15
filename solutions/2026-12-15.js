/**
 * Creates a reactive state proxy for vanilla JavaScript that automatically 
 * invokes registered callback functions whenever a tracked property changes.
 * Useful for building lightweight state management without heavy frameworks.
 */

function createReactiveStore(initialState, onUpdate) {
  return new Proxy(initialState, {
    set(target, property, value) {
      const oldValue = target[property];
      if (oldValue !== value) {
        target[property] = value;
        onUpdate(property, value, oldValue);
      }
      return true;
    }
  });
}

/*
// Usage Example:

const store = createReactiveStore({ count: 0, theme: 'light' }, (prop, newVal, oldVal) => {
  console.log(`Property '${prop}' changed from '${oldVal}' to '${newVal}'`);
});

store.count = 1; 
// Console output: Property 'count' changed from '0' to '1'

store.theme = 'dark'; 
// Console output: Property 'theme' changed from 'light' to 'dark'

store.count = 1; 
// No output because the value did not change
*/
