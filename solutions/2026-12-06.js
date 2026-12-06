/**
 * A reactive state hook for React that automatically synchronizes 
 * component state with the browser's URL search parameters.
 * 
 * @param {string} key - The search parameter key in the URL.
 * @param {string} defaultValue - The default value if the param is missing.
 * @returns {[string, function]} - Returns the current value and a setter function.
 * 
 * Usage Example:
 * const [filter, setFilter] = useQueryState('search', '');
 * // Calling setFilter('react') updates the URL to `?search=react` and re-renders.
 */

import { useState, useEffect, useCallback } from 'react';

export function useQueryState(key, defaultValue) {
  const getQueryValue = useCallback(() => {
    if (typeof window === 'undefined') return defaultValue;
    const params = new URLSearchParams(window.location.search);
    return params.get(key) ?? defaultValue;
  }, [key, defaultValue]);

  const [state, setState] = useState(getQueryValue);

  useEffect(() => {
    const handlePopState = () => setState(getQueryValue());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [getQueryValue]);

  const setQueryState = useCallback((newValue) => {
    const nextValue = typeof newValue === 'function' ? newValue(state) : newValue;
    setState(nextValue);

    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    
    if (nextValue === null || nextValue === undefined || nextValue === '') {
      url.searchParams.delete(key);
    } else {
      url.searchParams.set(key, nextValue);
    }

    window.history.pushState({}, '', url.toString());
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, [key, state]);

  return [state, setQueryState];
}
