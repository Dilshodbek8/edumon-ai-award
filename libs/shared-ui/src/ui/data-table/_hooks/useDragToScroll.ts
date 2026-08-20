import { useCallback, useEffect, useRef } from 'react';

const DRAG_THRESHOLD = 5;

export function useDragToScroll() {
	const containerRef = useRef<HTMLDivElement>(null);
	const isMouseDown = useRef(false);
	const hasDragged = useRef(false);
	const startX = useRef(0);
	const scrollLeftStart = useRef(0);

	const getScrollableEl = useCallback((): HTMLElement | null => {
		const container = containerRef.current;
		if (!container) return null;
		const inner = container.querySelector<HTMLElement>('.overflow-auto');
		return inner || container;
	}, []);

	useEffect(() => {
		const el = getScrollableEl();
		if (el) {
			el.style.cursor = 'grab';
		}
	}, [getScrollableEl]);

	const onMouseDown = useCallback(
		(e: React.MouseEvent<HTMLDivElement>) => {
			const el = getScrollableEl();
			if (!el) return;

			isMouseDown.current = true;
			hasDragged.current = false;
			startX.current = e.pageX;
			scrollLeftStart.current = el.scrollLeft;
		},
		[getScrollableEl],
	);

	const onMouseMove = useCallback(
		(e: React.MouseEvent<HTMLDivElement>) => {
			if (!isMouseDown.current) return;
			const el = getScrollableEl();
			if (!el) return;

			const dx = e.pageX - startX.current;

			if (!hasDragged.current && Math.abs(dx) < DRAG_THRESHOLD) return;

			if (!hasDragged.current) {
				hasDragged.current = true;
				el.style.cursor = 'grabbing';
				el.style.userSelect = 'none';
			}

			e.preventDefault();
			el.scrollLeft = scrollLeftStart.current - dx;
		},
		[getScrollableEl],
	);

	const onMouseUp = useCallback(() => {
		isMouseDown.current = false;
		if (hasDragged.current) {
			hasDragged.current = false;
			const el = getScrollableEl();
			if (el) {
				el.style.cursor = 'grab';
				el.style.removeProperty('user-select');
			}
		}
	}, [getScrollableEl]);

	const onMouseLeave = useCallback(() => {
		if (isMouseDown.current) {
			isMouseDown.current = false;
			hasDragged.current = false;
			const el = getScrollableEl();
			if (el) {
				el.style.cursor = 'grab';
				el.style.removeProperty('user-select');
			}
		}
	}, [getScrollableEl]);

	return {
		containerRef,
		dragHandlers: {
			onMouseDown,
			onMouseMove,
			onMouseUp,
			onMouseLeave,
		},
	};
}
