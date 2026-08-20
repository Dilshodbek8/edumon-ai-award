import { useEffect, useState } from 'react';

/**
 * Returns a debounced copy of `value` that only updates after `delay`ms
 * of inactivity. Useful for search inputs feeding React Query — the
 * queryKey only changes once typing pauses, instead of on every keystroke.
 */
export function useDebouncedValue<T>(value: T, delay = 400): T {
	const [debounced, setDebounced] = useState(value);

	useEffect(() => {
		const timer = setTimeout(() => setDebounced(value), delay);
		return () => clearTimeout(timer);
	}, [value, delay]);

	return debounced;
}
