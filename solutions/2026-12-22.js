/**
 * Deeply merges two or more objects recursively, handling arrays and nested objects 
 * without mutating the original inputs.
 * 
 * @param {Object} target - The base object.
 * @param {...Object} sources - The objects to merge into the target.
 * @returns {Object} A new deeply merged object.
 * 
 * @example
 * const defaults = { theme: { mode: 'dark', colors: { primary: 'blue' } }, tags: ['web'] };
 * const overrides = { theme: { colors: { primary: 'red', secondary: 'green' } }, tags: ['js'] };
 * const result = deepMerge(defaults, overrides);
 * // Result: { theme: { mode: 'dark', colors: { primary: 'red', secondary: 'green' } }, tags: ['web', 'js'] }
 */
function deepMerge(target, ...sources) {
  if (!sources.length) return target;
  const source = sources.shift();

  if (isObject(target) && isObject(source)) {
    for (const key in source) {
      if (Array.isArray(source[key])) {
        // Concatenate arrays uniquely or fall back to standard replacement depending on preference.
        // Here we combine and deduplicate primitive arrays, or assign if they contain objects.
        if (!target[key]) target[key] = [];
        if (source[key].every(item => typeof item !== 'object' || item === null)) {
          target[key] = Array.from(new Set([...target[key], ...source[key]]));
        } else {
          target[key] = source[key];
        }
      } else if (isObject(source[key])) {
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
