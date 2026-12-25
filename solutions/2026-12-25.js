/**
 * Creates a reactive state signal with automatic dependency tracking for vanilla JS.
 * When the signal's value changes, all subscribed effect functions re-run automatically.
 * 
 * @param {any} initialValue - The starting value of the signal.
 * @returns {Function} A getter/setter function for the signal.
 * 
 * Usage Example:
 * const count = signal(0);
 * 
 * effect(() => {
 *   console.log(`Count is now: ${count()}`);
 * });
 * 
 * count(1); // Logs: "Count is now: 1"
 * count(5); // Logs: "Count is now: 5"
 */

let activeEffect = null;

export function signal(initialValue) {
  let value = initialValue;
  const subscribers = new Set();

  return function (newValue) {
    if (arguments.length > 0 && newValue !== value) {
      value = newValue;
      subscribers.forEach(effect => effect());
    } else {
      if (activeEffect) {
        subscribers.add(activeEffect);
      }
    }
    return value;
  };
}

export function effect(fn) {
  const execute = () => {
    activeEffect = execute;
    try {
      fn();
    } finally {
      activeEffect = null;
    }
  };
  execute();
}
