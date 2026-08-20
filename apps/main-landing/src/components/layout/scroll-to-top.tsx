'use client';

import { Button } from '@esm-front/shared-ui';
import { ArrowUpToLine } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

const ScrollToTop = () => {
	const [showTopBtn, setShowTopBtn] = useState(false);

	const goToTop = useCallback(() => {
		window.scroll({
			top: 0,
			left: 0,
			behavior: 'smooth',
		});
	}, []);

	useEffect(() => {
		let timeoutId: NodeJS.Timeout;

		const handleScroll = () => {
			clearTimeout(timeoutId);
			timeoutId = setTimeout(() => {
				setShowTopBtn(window.scrollY > 400);
			}, 100);
		};

		window.addEventListener('scroll', handleScroll, { passive: true });

		return () => {
			clearTimeout(timeoutId);
			window.removeEventListener('scroll', handleScroll);
		};
	}, []);

	return (
		<>
			{showTopBtn && (
				<Button
					onClick={goToTop}
					className="fixed right-4 bottom-4 opacity-90 shadow-md"
					size="icon"
				>
					<ArrowUpToLine className="h-4 w-4" />
				</Button>
			)}
		</>
	);
};

export default ScrollToTop;
