import type React from 'react';
import { useEffect } from 'react';

type UseOutsideAlerterProps = {
	ref: React.RefObject<HTMLDivElement>;
	handler: () => void;
};

function useOutsideAlerter({ ref, handler }: UseOutsideAlerterProps) {
	useEffect(() => {
		function handleClickOutside(event: MouseEvent) {
			if (ref.current && !ref.current.contains(event.target as Node)) {
				handler();
			}
		}

		document.addEventListener('mousedown', handleClickOutside);
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, [ref, handler]);
}

export { useOutsideAlerter };
