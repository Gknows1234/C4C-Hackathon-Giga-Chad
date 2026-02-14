import { useState, useCallback } from 'react';

export function useLocalStorage(key, initialValue) {
    const prefixedKey = 'moodbridge_' + key;

    const [storedValue, setStoredValue] = useState(() => {
        try {
            const item = localStorage.getItem(prefixedKey);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            return initialValue;
        }
    });

    const setValue = useCallback((value) => {
        try {
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            setStoredValue(valueToStore);
            localStorage.setItem(prefixedKey, JSON.stringify(valueToStore));
        } catch (error) {
            console.warn('Failed to save to localStorage:', error);
        }
    }, [prefixedKey, storedValue]);

    return [storedValue, setValue];
}
