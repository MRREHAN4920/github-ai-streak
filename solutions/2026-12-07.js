/**
 * Creates a reactive state signal with automatic dependency tracking for vanilla JavaScript.
 * When the value updates, all subscribed effect functions automatically re-run.
 */
function createSignal(initialValue) {
  let value = initialValue;
  const subscribers = new Set();

  const get = () => {
    // If an effect is currently running, register it as a dependency
    if (createSignal.activeEffect) {
      subscribers.add(createSignal.activeEffect);
    }
    return value;
  };

  const set = (newValue) => {
    const nextValue = typeof newValue === 'function' ? newValue(value) : newValue;
    if (nextValue !== value) {
      value = nextValue;
      // Trigger all dependent effects
      subscribers.forEach(effect => effect());
    }
  };

  return [get, set];
}

createSignal.activeEffect = null;

function createEffect(fn) {
  const execute = () => {
    createSignal.activeEffect = execute;
    try {
      fn();
    } finally {
      createSignal.activeEffect = null;
    }
  };
  execute(); // Run immediately to collect initial dependencies
}

/*
// Usage Example:
const [count, setCount] = createSignal(0);
const [name, setName] = createSignal('Alice');

createEffect(() => {
  console.log(`${name()} clicked ${count()} times.`);
});
// Output: Alice clicked 0 times.

setCount(1);
// Output: Alice clicked 1 times.

setName('Bob');
// Output: Bob clicked 1 times.
*/
