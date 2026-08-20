import { useEffect } from 'react';

interface KeyboardShortcutsConfig {
	onSpace?: () => void;
	on1?: () => void;
	on2?: () => void;
	on3?: () => void;
	on4?: () => void;
	enabled?: boolean;
}

export function useKeyboardShortcuts({
	onSpace,
	on1,
	on2,
	on3,
	on4,
	enabled = true,
}: KeyboardShortcutsConfig) {
	useEffect(() => {
		if (!enabled) return;

		const handleKeyPress = (e: KeyboardEvent) => {
			const target = e.target as HTMLElement;
			if (
				target.tagName === 'INPUT' ||
				target.tagName === 'TEXTAREA' ||
				target.isContentEditable
			) {
				return;
			}

			switch (e.key) {
				case ' ':
					e.preventDefault();
					onSpace?.();
					break;
				case '1':
					e.preventDefault();
					on1?.();
					break;
				case '2':
					e.preventDefault();
					on2?.();
					break;
				case '3':
					e.preventDefault();
					on3?.();
					break;
				case '4':
					e.preventDefault();
					on4?.();
					break;
			}
		};

		window.addEventListener('keydown', handleKeyPress);
		return () => window.removeEventListener('keydown', handleKeyPress);
	}, [onSpace, on1, on2, on3, on4, enabled]);
}
