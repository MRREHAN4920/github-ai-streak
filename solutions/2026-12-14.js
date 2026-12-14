/**
 * Creates a reactive state proxy that automatically triggers a callback function
 * whenever any property (nested or shallow) within the state object is modified.
 * Useful for lightweight state management without heavy framework overhead.
 * 
 * @param {Object} target - The initial state object.
 * @param {Function} onChange - Callback executed on mutation, receiving (path, newValue, oldValue).
 * @returns {Object} A proxy wrapping the target state.
 */
function createReactiveState(target, onChange, path = []) {
  return new Proxy(target, {
    get(obj, prop) {
      if (prop === '__isProxy') return true;
      const value = obj[prop];
      if (value && typeof value === 'object' && !value.__isProxy) {
        return createReactiveState(value, onChange, [...path, prop]);
      }
      return value;
    },
    set(obj, prop, value) {
      const oldValue = obj[prop];
      if (oldValue !== value) {
        obj[prop] = value;
        onChange([...path, prop], value, oldValue);
      }
      return true;
    },
    deleteProperty(obj, prop) {
      if (prop in obj) {
        const oldValue = obj[prop];
        delete obj[prop];
        onChange([...path, prop], undefined, oldValue);
        return true;
      }
      return false;
    }
  });
}

// Usage Example:
// const state = createReactiveState(
//   { user: { name: 'Alice', settings: { theme: 'dark' } } },
//   (path, newValue, oldValue) => {
//     console.log(`Property '${path.join('.')}' changed from '${oldValue}' to '${newValue}'`);
//   }
// );
// 
// state.user.name = 'Bob'; 
// // Output: Property 'user.name' changed from 'Alice' to 'Bob'
// 
// state.user.settings.theme = 'light'; 
// // Output: Property 'user.settings.theme' changed from 'dark' to 'light'
