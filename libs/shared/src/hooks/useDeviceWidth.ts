import { useEffect, useState } from 'react';

export function useDeviceWidth() {
	const [sizes, setSizes] = useState({
		isMobile: window.innerWidth < 760,
		isTablet: window.innerWidth >= 760 && window.innerWidth < 768,
		isDesktop: window.innerWidth >= 768,
		isSmallMobile: window.innerWidth < 375,
	});

	useEffect(() => {
		const handleResize = () => {
			const width = window.innerWidth;
			setSizes({
				isMobile: width < 760,
				isTablet: width >= 760 && width < 768,
				isDesktop: width >= 768,
				isSmallMobile: width < 375,
			});
		};

		// Add event listener for window resize
		window.addEventListener('resize', handleResize);

		// Call handler right away so state gets updated with initial window size
		handleResize();

		// Clean up event listener on component unmount
		return () => window.removeEventListener('resize', handleResize);
	}, []);

	return sizes;
}
