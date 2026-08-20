import { Input, Kbd } from '@esm-front/shared-ui';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, SearchX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useSearch } from '../../context/search-context';
import SearchResultItem from './search-result-item';
import useSearchHandler, {
	type DocumentationResult,
} from './use-search-handler';

export default function CommandMenu() {
	const { t } = useTranslation();
	const { open, setOpen } = useSearch();
	const navigate = useNavigate();
	const [searchValue, setSearchValue] = useState('');
	const [activeIndex, setActiveIndex] = useState(0);
	const inputRef = useRef<HTMLInputElement>(null);
	const listRef = useRef<HTMLDivElement>(null);
	const { performSearch, results, isLoading, indexSize } = useSearchHandler();

	const hasQuery = searchValue.trim().length > 0;

	// Locking the page keeps the backdrop from scrolling under the panel. The
	// scroll offset is restored on close, which `overflow: hidden` alone loses.
	useEffect(() => {
		if (!open) return;

		const { scrollY } = window;
		const previous = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		return () => {
			document.body.style.overflow = previous;
			window.scrollTo({ top: scrollY, behavior: 'auto' });
		};
	}, [open]);

	useEffect(() => {
		const timeoutId = setTimeout(() => performSearch(searchValue), 150);
		return () => clearTimeout(timeoutId);
	}, [searchValue, performSearch]);

	useEffect(() => setActiveIndex(0), [results]);

	useEffect(() => {
		if (open && inputRef.current) {
			const timer = setTimeout(() => inputRef.current?.focus(), 60);
			return () => clearTimeout(timer);
		}
	}, [open]);

	const close = useCallback(() => {
		setOpen(false);
		setSearchValue('');
	}, [setOpen]);

	const select = useCallback(
		(result: DocumentationResult) => {
			close();
			navigate(`/${result.slug}`);
		},
		[close, navigate],
	);

	// The footer advertises ↑↓ and Enter, so they have to work.
	const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
		if (event.key === 'Escape') {
			event.preventDefault();
			close();
			return;
		}

		if (!results.length) return;

		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			const step = event.key === 'ArrowDown' ? 1 : -1;
			const next = (activeIndex + step + results.length) % results.length;
			setActiveIndex(next);
			listRef.current
				?.querySelector(`#docs-search-option-${results[next].id}`)
				?.scrollIntoView({ block: 'nearest' });
			return;
		}

		if (event.key === 'Enter') {
			event.preventDefault();
			const result = results[activeIndex];
			if (result) select(result);
		}
	};

	return (
		<AnimatePresence>
			{open && (
				<>
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: 0.15 }}
						style={{ zIndex: 60 }}
						className="fixed inset-0 bg-foreground/25 backdrop-blur-sm"
						onClick={close}
					/>

					{/* On a phone the panel is a full-height sheet: a centred dialog put
					    its results behind the on-screen keyboard. */}
					<motion.div
						initial={{ opacity: 0, scale: 0.98, y: -12 }}
						animate={{ opacity: 1, scale: 1, y: 0 }}
						exit={{ opacity: 0, scale: 0.98, y: -12 }}
						transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
						style={{ zIndex: 61 }}
						role="dialog"
						aria-modal="true"
						aria-label={t('Hujjatlarni qidirish...')}
						onKeyDown={onKeyDown}
						className="fixed inset-0 flex flex-col overflow-hidden bg-background sm:inset-x-4 sm:top-[12vh] sm:bottom-auto sm:mx-auto sm:max-h-[70dvh] sm:max-w-2xl sm:rounded-xl sm:border sm:border-border sm:shadow-2xl"
					>
						<div className="flex shrink-0 items-center gap-2 border-b border-border px-3 py-2.5 sm:px-3">
							<Search className="ml-1 h-4 w-4 shrink-0 text-muted-foreground" />
							<Input
								ref={inputRef}
								autoFocus
								role="combobox"
								aria-expanded
								aria-controls="docs-search-results"
								aria-activedescendant={
									results[activeIndex]
										? `docs-search-option-${results[activeIndex].id}`
										: undefined
								}
								placeholder={t('Hujjatlarni qidirish...')}
								value={searchValue}
								onChange={(event) => setSearchValue(event.target.value)}
								className="h-10 border-0 bg-transparent px-1 text-base shadow-none focus-visible:ring-0"
							/>
							<button
								type="button"
								onClick={close}
								className="shrink-0 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-accent sm:hidden"
							>
								{t('Yopish')}
							</button>
							<Kbd className="mr-1 hidden shrink-0 sm:inline-flex">Esc</Kbd>
						</div>

						<div
							ref={listRef}
							id="docs-search-results"
							role="listbox"
							aria-label={t('Qidiruv natijalari')}
							className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
						>
							{!hasQuery && (
								<p className="px-5 py-10 text-center text-sm text-muted-foreground">
									{t('Sahifa nomi yoki matn bo`yicha qidiring')}
									{indexSize > 0 && (
										<span className="mt-1 block text-xs opacity-70">
											{indexSize} {t('ta sahifa')}
										</span>
									)}
								</p>
							)}

							{hasQuery && !isLoading && results.length === 0 && (
								<div className="flex flex-col items-center gap-2 px-5 py-12 text-center">
									<SearchX className="h-6 w-6 text-muted-foreground" />
									<p className="text-sm font-medium text-foreground">
										{t('Hech narsa topilmadi')}
									</p>
									<p className="text-xs text-muted-foreground">
										{t('Boshqa so`z bilan urinib ko`ring yoki chap menyudan tanlang.')}
									</p>
								</div>
							)}

							{results.length > 0 && (
								<div className="divide-y divide-border">
									{results.map((result, index) => (
										<SearchResultItem
											key={result.id}
											result={result}
											query={searchValue}
											isActive={index === activeIndex}
											onSelect={select}
											onHover={() => setActiveIndex(index)}
										/>
									))}
								</div>
							)}
						</div>

						{results.length > 0 && (
							<div className="hidden shrink-0 items-center justify-between border-t border-border bg-muted/30 px-5 py-2.5 text-xs text-muted-foreground sm:flex">
								<span>
									{results.length} {t('ta natija topildi')}
								</span>
								<span className="flex items-center gap-4">
									<span className="flex items-center gap-1.5">
										<Kbd>↑</Kbd>
										<Kbd>↓</Kbd>
										{t('Navigatsiya')}
									</span>
									<span className="flex items-center gap-1.5">
										<Kbd>Enter</Kbd>
										{t('Tanlash')}
									</span>
								</span>
							</div>
						)}
					</motion.div>
				</>
			)}
		</AnimatePresence>
	);
}
