import { useEffect, useState } from 'react';

/**
 * The docs shell has exactly two layouts: a phone/tablet one (nav in a sheet,
 * section spine collapsed into a bar) and a desktop one (two sticky rails).
 * They swap at Tailwind's `lg`, so the JS that decides which to render has to
 * agree with the CSS that hides them.
 *
 * The shared `useDeviceWidth` hook flips `isMobile` at 760px while the sidebar
 * was hidden below `md` (768px) — so between 760px and 767px the reader got no
 * navigation at all: the hamburger toggled the desktop sidebar's state and the
 * desktop sidebar was still `display: none`. One breakpoint, one media query,
 * no dead band. `useDeviceWidth` is left alone because four other apps depend
 * on its 760px contract.
 */
export const DOCS_DESKTOP_QUERY = '(min-width: 1024px)';

export function useIsDocsDesktop(): boolean {
	const [isDesktop, setIsDesktop] = useState(
		() =>
			typeof window !== 'undefined' &&
			window.matchMedia(DOCS_DESKTOP_QUERY).matches,
	);

	useEffect(() => {
		const query = window.matchMedia(DOCS_DESKTOP_QUERY);
		const onChange = (event: MediaQueryListEvent) => setIsDesktop(event.matches);

		setIsDesktop(query.matches);
		query.addEventListener('change', onChange);
		return () => query.removeEventListener('change', onChange);
	}, []);

	return isDesktop;
}
