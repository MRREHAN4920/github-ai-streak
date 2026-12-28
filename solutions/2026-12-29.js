/**
 * Creates a reactive property reference object that automatically synchronizes 
 * a React component's local state with a persistent storage mechanism 
 * (like localStorage or sessionStorage), complete with cross-tab synchronization.
 * 
 * @param {string} key - The storage key.
 * @param {any} initialValue - The default value if none exists in storage.
 * @param {Storage} [storage=localStorage] - The web storage instance to use.
 * @returns {[any, Function, Function]} - Returns [value, setValue, removeValue]
 */
import { useState, useEffect, useCallback } from 'react';

function useSyncedStorage(key, initialValue, storage = typeof window !== 'undefined' ? window.localStorage : null) {
  const readValue = useCallback(() => {
    if (!storage) return initialValue;
    try {
      const item = storage.getItem(key);
      return item !== null ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  }, [key, initialValue, storage]);

  const [storedValue, setStoredValue] = useState(readValue);

  const setValue = useCallback((value) => {
    if (!storage) return;
    try {
      const newValue = value instanceof Function ? value(storedValue) : value;
      storage.setItem(key, JSON.stringify(newValue));
      setStoredValue(newValue);
      window.dispatchEvent(new StorageEvent('storage', { key, newValue: JSON.stringify(newValue) }));
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storage, storedValue]);

  const removeValue = useCallback(() => {
    if (!storage) return;
    try {
      storage.removeItem(key);
      setStoredValue(initialValue);
      window.dispatchEvent(new StorageEvent('storage', { key, newValue: null }));
    } catch (error) {
      console.warn(`Error removing localStorage key "${key}":`, error);
    }
  }, [key, storage, initialValue]);

  useEffect(() => {
    setStoredValue(readValue());
    const handleStorageChange = (event) => {
      if (event.key === key && event.storageArea === storage) {
        setStoredValue(event.newValue !== null ? JSON.parse(event.newValue) : initialValue);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key, readValue, storage, initialValue]);

  return [storedValue, setValue, removeValue];
}

/*
// Usage Example in a React Component:
function ThemeToggle() {
  const [theme, setTheme, resetTheme] = useSyncedStorage('app-theme', 'light');

  return (
    <div>
      <p>Current theme: {theme}</p>
      <button onClick={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}>
        Toggle Theme
      </button>
      <button onClick={resetTheme}>Reset to Default</button>
    </div>
  );
}
*/
