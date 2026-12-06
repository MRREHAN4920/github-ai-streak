/**
 * Creates a reactive state proxy that automatically triggers a callback function
 * whenever any property (nested or shallow) is mutated. Useful for lightweight
 * state management without heavy frameworks.
 * 
 * @param {Object} target - The initial state object.
 * @param {Function} onChange - The callback executed on mutation, receiving (path, value, target).
 * @returns {Object} A proxied version of the target object.
 */
function createReactiveState(target, onChange, path = []) {
  return new Proxy(target, {
    get(obj, prop) {
      const value = Reflect.get(obj, prop);
      if (value && typeof value === 'object' && !Object.isFrozen(value)) {
        return createReactiveState(value, onChange, [...path, prop]);
      }
      return value;
    },
    set(obj, prop, value) {
      const oldValue = Reflect.get(obj, prop);
      const result = Reflect.set(obj, prop, value);
      if (oldValue !== value) {
        onChange([...path, prop], value, target);
      }
      return result;
    },
    deleteProperty(obj, prop) {
      const result = Reflect.deleteProperty(obj, prop);
      onChange([...path, prop], undefined, target);
      return result;
    }
  });
}

// Usage Example:
// const state = createReactiveState(
//   { user: { name: 'Alice', settings: { theme: 'dark' } } },
//   (path, value) => console.log(`Property '${path.join('.')}' changed to:`, value)
// );
// 
// state.user.name = 'Bob'; // Logs: Property 'user.name' changed to: Bob
// state.user.settings.theme = 'light'; // Logs: Property 'user.settings.theme' changed to: light
