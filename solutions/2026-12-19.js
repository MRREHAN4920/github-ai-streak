/**
 * Creates a reactive state signal with automatic dependency tracking for vanilla JavaScript.
 * When the value updates, all registered effect functions that read the signal are automatically re-run.
 */
function createSignal(initialValue) {
  let value = initialValue;
  const subscribers = new Set();

  const get = () => {
    // If an effect is currently running, register it as a subscriber
    if (currentEffect) {
      subscribers.add(currentEffect);
    }
    return value;
  };

  const set = (newValue) => {
    const resolvedValue = typeof newValue === 'function' ? newValue(value) : newValue;
    if (resolvedValue !== value) {
      value = resolvedValue;
      // Trigger all dependent effects
      subscribers.forEach(effect => effect());
    }
  };

  return [get, set];
}

let currentEffect = null;

function createEffect(effectFn) {
  const execute = () => {
    currentEffect = execute;
    try {
      effectFn();
    } finally {
      currentEffect = null;
    }
  };
  execute();
}

// --- Usage Example ---
// const [count, setCount] = createSignal(0);
// const [name, setName] = createSignal('Alice');
//
// createEffect(() => {
//   console.log(`${name()} clicked ${count()} times.`);
// });
// 
// setCount(1); // Output: Alice clicked 1 times.
// setCount(2); // Output: Alice clicked 2 times.
// setName('Bob'); // Output: Bob clicked 2 times.
