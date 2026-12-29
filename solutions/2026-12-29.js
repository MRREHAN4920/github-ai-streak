/**
 * Creates a reactive state proxy that automatically schedules a microtask-debounced 
 * callback whenever any property (deeply nested or flat) is mutated. Perfect for 
 * lightweight state management without heavy framework overhead.
 * 
 * @param {Object} target - The initial state object.
 * @param {Function} onChange - The callback triggered on state changes.
 * @returns {Proxy} The reactive state proxy.
 */
function createReactiveState(target, onChange) {
  let isPending = false;

  function triggerUpdate() {
    if (!isPending) {
      isPending = true;
      queueMicrotask(() => {
        isPending = false;
        onChange();
      });
    }
  }

  const handler = {
    get(obj, prop) {
      const value = Reflect.get(obj, prop);
      // Recursively wrap nested objects/arrays to maintain reactivity deep in the tree
      if (value && typeof value === 'object') {
        return new Proxy(value, handler);
      }
      return value;
    },
    set(obj, prop, value) {
      const oldValue = obj[prop];
      const success = Reflect.set(obj, prop, value);
      if (success && oldValue !== value) {
        triggerUpdate();
      }
      return success;
    },
    deleteProperty(obj, prop) {
      const success = Reflect.deleteProperty(obj, prop);
      if (success) {
        triggerUpdate();
      }
      return success;
    }
  };

  return new Proxy(target, handler);
}

/*
// Usage Example:

const state = createReactiveState(
  { user: { name: 'Alice', visits: 1 }, items: [] },
  () => console.log('State updated!', JSON.stringify(state))
);

state.user.visits++; // Triggers update after microtask
state.items.push('New Item'); // Triggers update after microtask

// Console output will show:
// State updated! {"user":{"name":"Alice","visits":2},"items":["New Item"]}
*/
