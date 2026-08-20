import type { CleanupFn } from '@atlaskit/pragmatic-drag-and-drop/dist/types/internal-types';
import { cn, Scroller } from '@esm-front/shared-ui';
import type { BoardType } from '@esm-front/shared/types';
import { bindAll } from 'bind-event-listener';
import { useEffect, useRef } from 'react';
import invariant from 'tiny-invariant';
import { useBoardSettingsContext } from '../context';
import BoardSettingsContextProvider from '../context/board-context';
import { useGeneralBoardDragging } from '../hooks/useGeneralBoardDragging';
import { blockBoardPanningAttr } from '../utils';
import BoardColumn from './board-column';
import InsertList from './board-column/components/insert-list';

const BoardContent = ({ board }: { board: BoardType }) => {
	const scrollableRef = useRef<HTMLDivElement | null>(null);

	const { settings } = useBoardSettingsContext();

	const { data } = useGeneralBoardDragging({ board, scrollableRef });

	// Scrollable panning
	useEffect(() => {
		let cleanupActive: CleanupFn | null = null;
		const scrollable = scrollableRef.current;
		invariant(scrollable);

		function begin({ startX }: { startX: number }) {
			let lastX = startX;

			// Explicitly type the cleanup function
			const cleanupEvents: CleanupFn = bindAll(
				window,
				[
					{
						type: 'pointermove',
						listener: (event: PointerEvent) => {
							const currentX = event.clientX;
							const diffX = lastX - currentX;

							lastX = currentX;
							scrollable?.scrollBy({ left: diffX });
						},
					},
					// stop panning if we see any of these events
					...(
						[
							'pointercancel',
							'pointerup',
							'pointerdown',
							'keydown',
							'resize',
							'click',
							'visibilitychange',
						] as const
					).map((eventName) => ({
						type: eventName,
						// Explicitly type the listener to return void
						listener: (): void => cleanupEvents(),
					})),
				],
				// need to make sure we are not after the "pointerdown" on the scrollable
				// Also this is helpful to make sure we always hear about events from this point
				{ capture: true },
			);

			cleanupActive = cleanupEvents;
		}

		const cleanupStart = bindAll(scrollable, [
			{
				type: 'pointerdown',
				listener: (event: PointerEvent) => {
					if (!(event.target instanceof HTMLElement)) {
						return;
					}
					// ignore interactive elements
					if (event.target.closest(`[${blockBoardPanningAttr}]`)) {
						return;
					}

					begin({ startX: event.clientX });
				},
			},
		]);

		return function cleanupAll() {
			cleanupStart();
			cleanupActive?.();
		};
	}, []);

	return (
		<BoardSettingsContextProvider>
			<div className={cn('w-full h-full')}>
				<Scroller orientation="horizontal" className="h-full" asChild>
					<div
						className={cn(
							'flex h-full flex-row gap-3 overflow-y-hidden p-3',
							'[scrollbar-color:theme(colors.gray.600)_theme(colors.gray.800)]',
							'[scrollbar-width:thin]',
							{ 'rounded border-2 border-dashed': settings.isBoardMoreObvious },
						)}
						ref={scrollableRef}
					>
						{data?.lists?.map((list) => (
							<BoardColumn key={list.id} columnEntries={list} />
						))}
						<InsertList boardData={board} />
					</div>
				</Scroller>
			</div>
		</BoardSettingsContextProvider>
	);
};

export default BoardContent;
