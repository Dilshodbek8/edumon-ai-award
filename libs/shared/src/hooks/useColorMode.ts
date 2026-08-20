import { useEffect, useState } from 'react';

const THEME_KEY = 'color-theme';

export const useColorMode = (): [string, (value: string) => void] => {
	const [colorMode, setColorModeState] = useState(() => {
		return localStorage.getItem(THEME_KEY) || 'light';
	});

	useEffect(() => {
		const root = window.document.documentElement;
		root.classList.remove('light', 'dark');

		const appliedMode =
			colorMode === 'system'
				? window.matchMedia('(prefers-color-scheme: dark)').matches
					? 'dark'
					: 'light'
				: colorMode;

		root.classList.add(appliedMode);
		localStorage.setItem(THEME_KEY, colorMode);
	}, [colorMode]);

	// Listen to storage changes from other tabs
	useEffect(() => {
		const onStorageChange = (e: StorageEvent) => {
			if (e.key === THEME_KEY && e.newValue) {
				setColorModeState(e.newValue);
			}
		};
		window.addEventListener('storage', onStorageChange);
		return () => {
			window.removeEventListener('storage', onStorageChange);
		};
	}, []);

	// Update state + localStorage
	const setColorMode = (value: string) => {
		setColorModeState(value);
		localStorage.setItem(THEME_KEY, value);
	};

	return [colorMode, setColorMode];
};
