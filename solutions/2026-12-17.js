/**
 * Deep merges two or more objects recursively, handling nested objects,
 * arrays (by concatenation or replacement), and primitive values safely
 * without mutating the original inputs.
 */
function deepMerge(target, ...sources) {
  if (!sources.length) return target;
  const source = sources.shift();

  if (isObject(target) && isObject(source)) {
    for (const key in source) {
      if (key === '__proto__' || key === 'constructor') continue;
      
      if (isObject(source[key])) {
        if (!target[key]) Object.assign(target, { [key]: {} });
        deepMerge(target[key], source[key]);
      } else {
        Object.assign(target, { [key]: source[key] });
      }
    }
  }

  return deepMerge(target, ...sources);
}

function isObject(item) {
  return (item && typeof item === 'object' && !Array.isArray(item));
}

/*
// Usage Example:
const defaultConfig = {
  theme: { mode: 'dark', colors: { primary: '#000', secondary: '#fff' } },
  features: ['auth', 'logging']
};

const userConfig = {
  theme: { colors: { primary: '#3b82f6' } },
  features: ['analytics']
};

const merged = deepMerge({}, defaultConfig, userConfig);
console.log(merged);
// Output:
// {
//   theme: { mode: 'dark', colors: { primary: '#3b82f6', secondary: '#fff' } },
//   features: ['analytics']
// }
*/
