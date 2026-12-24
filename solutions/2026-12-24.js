/**
 * Creates a reactive state holder with automatic dependency tracking for vanilla JavaScript.
 * Allows components or functions to subscribe to state changes and re-run automatically when accessed properties update.
 */

let currentEffect = null;

function createReactive(initialState) {
  const dependencies = new Map();

  const getDeps = (target, prop) => {
    if (!dependencies.has(target)) {
      dependencies.set(target, new Map());
    }
    const propMap = dependencies.get(target);
    if (!propMap.has(prop)) {
      propMap.set(prop, new Set());
    }
    return propMap.get(prop);
  };

  const handler = {
    get(target, prop, receiver) {
      if (currentEffect) {
        const deps = getDeps(target, prop);
        deps.add(currentEffect);
      }
      const res = Reflect.get(target, prop, receiver);
      return (res !== null && typeof res === 'object') 
        ? new Proxy(res, handler) 
        : res;
    },
    set(target, prop, value, receiver) {
      const oldValue = target[prop];
      const result = Reflect.set(target, prop, value, receiver);
      if (oldValue !== value) {
        const deps = getDeps(target, prop);
        deps.forEach(effect => effect());
      }
      return result;
    }
  };

  return new Proxy(initialState, handler);
}

function effect(fn) {
  currentEffect = fn;
  fn();
  currentEffect = null;
}

/*
// Usage Example:

const state = createReactive({ count: 0, text: 'Hello' });

effect(() => {
  console.log(`Count is: ${state.count}`);
});

effect(() => {
  console.log(`Text is: ${state.text}`);
});

state.count++; // Triggers only the first effect: "Count is: 1"
state.text = 'World'; // Triggers only the second effect: "Text is: World"
*/
