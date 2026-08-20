import React from 'react';

export const DOC_CONTENT_ID = 'included-document-content';

export interface DocHeading {
	id: string;
	text: string;
	level: number;
}

interface DocOutlineValue {
	headings: DocHeading[];
	activeId: string;
	/** 0-based index of the active heading, -1 before the first one. */
	activeIndex: number;
	/** How far the reader is through the document, 0…1. */
	progress: number;
	goTo: (id: string) => void;
}

const DocOutlineContext = React.createContext<DocOutlineValue | null>(null);

const MAX_DEPTH = 4;
const HEADING_SELECTOR = Array.from(
	{ length: MAX_DEPTH },
	(_, index) => `h${index + 1}`,
).join(', ');

function slugify(text: string, index: number): string {
	const base = text
		.toLowerCase()
		.trim()
		.replace(/[^\p{Letter}\p{Number}]+/gu, '-')
		.replace(/(^-|-$)/g, '');

	return base || `bolim-${index + 1}`;
}

function headerOffset(): number {
	const raw = getComputedStyle(document.documentElement).getPropertyValue(
		'--header-height',
	);
	const parsed = Number.parseFloat(raw);
	if (Number.isNaN(parsed)) return 64;

	return raw.includes('rem')
		? parsed *
				Number.parseFloat(getComputedStyle(document.documentElement).fontSize)
		: parsed;
}

function prefersReducedMotion(): boolean {
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Reads the outline of the rendered document and tracks where the reader is.
 *
 * Active-section tracking is a scroll-position resolver rather than an
 * IntersectionObserver: the observer approach needs a `rootMargin` computed
 * from the viewport, which silently stops matching whenever the header height
 * or the scroll container changes — and it can never highlight a final section
 * that is shorter than the observation band. "The last heading that has passed
 * under the header" is what a reader means by "where I am", so that is what
 * this computes.
 */
export function DocOutlineProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const [headings, setHeadings] = React.useState<DocHeading[]>([]);
	const [activeId, setActiveId] = React.useState('');
	const [progress, setProgress] = React.useState(0);

	// Collect headings, and keep collecting as the document re-renders
	// (language switch, lazy content, editor hydration).
	//
	// The provider lives above a `lazy()` route, so on first paint the content
	// container does not exist yet. Watching `document.body` means the outline
	// picks it up the moment it mounts instead of giving up and leaving the rail
	// permanently empty.
	React.useEffect(() => {
		const read = () => {
			const container = document.getElementById(DOC_CONTENT_ID);
			if (!container) {
				setHeadings((previous) => (previous.length ? [] : previous));
				return;
			}

			const elements = Array.from(
				container.querySelectorAll<HTMLElement>(HEADING_SELECTOR),
			).filter(
				(element) =>
					(element.textContent ?? '').trim().length > 0 &&
					// A heading the reader can't see doesn't belong in the outline —
					// e.g. the lead heading dropped for duplicating the page title.
					element.dataset.docsDuplicate !== 'true' &&
					element.offsetParent !== null,
			);

			const next = elements.map((element, index) => {
				const text = (element.textContent ?? '').trim();
				if (!element.id) element.id = slugify(text, index);

				return {
					id: element.id,
					text,
					level: Number.parseInt(element.tagName.slice(1), 10),
				};
			});

			setHeadings((previous) => {
				const same =
					previous.length === next.length &&
					previous.every(
						(heading, index) =>
							heading.id === next[index].id && heading.text === next[index].text,
					);
				return same ? previous : next;
			});
		};

		read();

		// Coalesced to one read per frame: the observer is on `document.body`, so
		// an overlay opening or a menu expanding would otherwise each trigger a
		// full re-scan.
		let frame = 0;
		const schedule = () => {
			if (frame) return;
			frame = window.requestAnimationFrame(() => {
				frame = 0;
				read();
			});
		};

		const observer = new MutationObserver(schedule);
		observer.observe(document.body, { childList: true, subtree: true });

		return () => {
			if (frame) window.cancelAnimationFrame(frame);
			observer.disconnect();
		};
	}, []);

	// Track the active heading and read-progress against the page scroll.
	React.useEffect(() => {
		if (!headings.length) {
			setActiveId('');
			setProgress(0);
			return;
		}

		let frame = 0;

		const measure = () => {
			frame = 0;
			const threshold = headerOffset() + 24;

			let current = headings[0].id;
			for (const heading of headings) {
				const element = document.getElementById(heading.id);
				if (!element) continue;
				if (element.getBoundingClientRect().top <= threshold) {
					current = heading.id;
				} else break;
			}

			// At the very bottom the final section is what's on screen, even if
			// its own heading never crossed the threshold.
			const atBottom =
				window.innerHeight + window.scrollY >=
				document.documentElement.scrollHeight - 2;
			if (atBottom) current = headings[headings.length - 1].id;

			setActiveId(current);

			const container = document.getElementById(DOC_CONTENT_ID);
			if (container) {
				const box = container.getBoundingClientRect();
				const travelled = threshold - box.top;
				const distance = Math.max(box.height - window.innerHeight * 0.5, 1);
				// The gauge tracks the reading line, but a page short enough that its
				// end is already on screen would leave it stuck part-full — so
				// reaching the bottom always reads as complete.
				setProgress(atBottom ? 1 : Math.min(Math.max(travelled / distance, 0), 1));
			}
		};

		const onScroll = () => {
			if (frame) return;
			frame = window.requestAnimationFrame(measure);
		};

		measure();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll);

		return () => {
			if (frame) window.cancelAnimationFrame(frame);
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
		};
	}, [headings]);

	const goTo = React.useCallback((id: string) => {
		const element = document.getElementById(id);
		if (!element) return;

		// `scroll-padding-top` on <html> keeps the target clear of the sticky
		// header, so there is no offset arithmetic to get wrong here.
		element.scrollIntoView({
			block: 'start',
			behavior: prefersReducedMotion() ? 'auto' : 'smooth',
		});

		const url = `${window.location.pathname}${window.location.search}#${id}`;
		window.history.replaceState(window.history.state, '', url);
	}, []);

	const value = React.useMemo<DocOutlineValue>(
		() => ({
			headings,
			activeId,
			activeIndex: headings.findIndex((heading) => heading.id === activeId),
			progress,
			goTo,
		}),
		[headings, activeId, progress, goTo],
	);

	return (
		<DocOutlineContext.Provider value={value}>
			{children}
		</DocOutlineContext.Provider>
	);
}

export function useDocOutline(): DocOutlineValue {
	const context = React.useContext(DocOutlineContext);
	if (!context) {
		throw new Error('useDocOutline must be used within a DocOutlineProvider.');
	}

	return context;
}
