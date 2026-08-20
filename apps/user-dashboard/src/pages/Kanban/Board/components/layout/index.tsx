import { cn } from '@esm-front/shared-ui';
import type { BoardType } from '@esm-front/shared/types';
import { useMemo, useState, type ReactNode } from 'react';
import { boardBackgrounds, type BoardBackground } from '../../../constants';
import BoardActions from './components/board-actions';
import BoardMenu from './components/board-menu';
import BoardTitle from './components/board-title';

type Props = {
	readonly children: ReactNode;
	readonly board: BoardType;
};

export default function BoardLayout({ children, board }: Props) {
	const [isBoardMenuVisible, setIsBoardMenuVisible] = useState(false);

	const bg = useMemo<BoardBackground | undefined>(
		() => boardBackgrounds.find((b) => b.id === board.image_id),
		[board.image_id],
	);

	const bestSrc = useMemo(() => {
		if (!bg) return undefined;
		if (!bg.variants?.length) return bg.src;

		const required = window.innerWidth * (window.devicePixelRatio || 1);
		const sorted = [...bg.variants].sort((a, b) => a.width - b.width);
		return sorted.find((v) => v.width >= required)?.src ?? sorted.at(-1)?.src;
	}, [bg]);

	return (
		<section className="relative w-full h-full overflow-hidden">
			{bestSrc && (
				<>
					<picture>
						<source srcSet={bestSrc} type="image/jpeg" />
						<img
							src={bestSrc}
							alt={board.title ?? 'Board background'}
							className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none brightness-110 contrast-105"
							loading="eager"
							decoding="sync"
						/>
					</picture>
					<div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/5 to-black/20 pointer-events-none" />
				</>
			)}

			<div className="relative z-10 flex h-full">
				<div
					className={cn(
						'flex flex-col h-full transition-[width] duration-300 ease-in-out',
						{
							'w-[calc(100%_-_310px)]': isBoardMenuVisible,
							'w-full': !isBoardMenuVisible,
						},
					)}
				>
					<div className="w-full min-h-14 p-3 bg-black/20 flex flex-wrap items-center justify-between backdrop-blur-sm gap-2 border-b border-white/10">
						<BoardTitle board={board} />
						<BoardActions
							isBoardMenuVisible={isBoardMenuVisible}
							setIsBoardMenuVisible={setIsBoardMenuVisible}
						/>
					</div>

					<div className="flex-1 overflow-hidden">{children}</div>
				</div>

				<BoardMenu
					isBoardMenuVisible={isBoardMenuVisible}
					setIsBoardMenuVisible={setIsBoardMenuVisible}
				/>
			</div>
		</section>
	);
}
