/**
 * Creates a reactive state proxy that automatically triggers a callback function
 * whenever any nested property within the state object is mutated. 
 * Useful for lightweight state management without heavy framework overhead.
 * 
 * @param {Object} initialVal - The starting state object.
 * @param {Function} onUpdate - Callback executed on any mutation (receives path, value, and target).
 * @returns {Object} A proxied version of the initial state.
 */
function createReactiveState(initialVal, onUpdate) {
  const handler = {
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver);
      return (value && typeof value === 'object') 
        ? new Proxy(value, handler) 
        : value;
    },
    set(target, prop, value, receiver) {
      const oldValue = target[prop];
      const success = Reflect.set(target, prop, value, receiver);
      if (success && oldValue !== value) {
        onUpdate({ prop, value, oldValue, target });
      }
      return success;
    }
  };

  return new Proxy(initialVal, handler);
}

/*
// Usage Example:

const state = createReactiveState(
  { user: { name: 'Alice', age: 30 }, theme: 'dark' },
  ({ prop, value, oldValue }) => {
    console.log(`State changed! Property '${prop}' went from`, oldValue, 'to', value);
  }
);

state.theme = 'light'; 
// Output: State changed! Property 'theme' went from dark to light

state.user.age = 31; 
// Output: State changed! Property 'age' went from 30 to 31
*/
