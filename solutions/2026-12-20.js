/**
 * Creates a reactive state signal with automatic dependency tracking for effects.
 * A lightweight alternative to full state-management libraries for vanilla JS.
 * 
 * @param {any} initialValue - The starting value of the state.
 * @returns {[() => any, (newValue: any | function) => void]} A getter and setter pair.
 * 
 * @example
 * const [count, setCount] = signal(0);
 * effect(() => console.log(`Count is: ${count()}`));
 * setCount(1); // Automatically logs: "Count is: 1"
 */

let currentEffect = null;

function signal(initialValue) {
  let value = initialValue;
  const subscribers = new Set();

  const getter = () => {
    if (currentEffect) {
      subscribers.add(currentEffect);
    }
    return value;
  };

  const setter = (newValue) => {
    value = typeof newValue === 'function' ? newValue(value) : newValue;
    subscribers.forEach(effect => effect());
  };

  return [getter, setter];
}

function effect(fn) {
  currentEffect = fn;
  fn();
  currentEffect = null;
}
