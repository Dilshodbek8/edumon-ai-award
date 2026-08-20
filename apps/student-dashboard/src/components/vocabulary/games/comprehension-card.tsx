import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import TinderCard from 'react-tinder-card';
import { MiniAudioPlayer as AudioPlayer } from '@esm-front/shared-ui';
import { CardImage } from '../card-image';
import type { CardData } from '../types';
import { PhaseCompleteCard } from './phase-complete-card';

interface CardProgressItem {
	id: string;
	card_id: string;
	card?: CardData;
}

interface Props {
	cards: CardProgressItem[];
	onAllSwiped: (action: 'continue' | 'repeat') => void;
	className?: string;
}

const CARD_WIDTH = 340;
const CARD_HEIGHT = 530;

/**
 * COMPREHENSION PHASE - Swipeable card deck (Tinder-style)
 *
 * Front: Image, word, pronunciation, word type, audio
 * Back: Translation, definition, scrollable examples, audio, image
 * Tap to flip, swipe to dismiss
 */
export function ComprehensionCard({
	cards,
	onAllSwiped,
	className = '',
}: Props) {
	const { t } = useTranslation();
	const [swipedCount, setSwipedCount] = useState(0);
	const [flippedCards, setFlippedCards] = useState<Set<string>>(new Set());
	const [swipedIds, setSwipedIds] = useState<Set<string>>(new Set());

	// Cards are rendered bottom-to-top, so reverse for display
	const displayCards = useMemo(() => [...cards].reverse(), [cards]);

	const allSwiped = swipedCount >= cards.length;

	const handleSwipe = useCallback((_direction: string, cardId: string) => {
		setSwipedIds((prev) => new Set(prev).add(cardId));
		setSwipedCount((prev) => prev + 1);
	}, []);

	const toggleFlip = useCallback((cardId: string, e: React.MouseEvent) => {
		e.stopPropagation();
		setFlippedCards((prev) => {
			const next = new Set(prev);
			if (next.has(cardId)) {
				next.delete(cardId);
			} else {
				next.add(cardId);
			}
			return next;
		});
	}, []);

	const handleRepeat = useCallback(() => {
		setSwipedCount(0);
		setFlippedCards(new Set());
		setSwipedIds(new Set());
		onAllSwiped('repeat');
	}, [onAllSwiped]);

	const handleContinue = useCallback(() => {
		onAllSwiped('continue');
	}, [onAllSwiped]);

	// All cards swiped - show decision screen
	if (allSwiped) {
		return (
			<PhaseCompleteCard
				title={t("Barcha so'zlar ko'rib chiqildi!")}
				cardCount={cards.length}
				nextStepLabel={t('Keyingi qadam')}
				nextStepDescription={t("So'zlarni tarjimalari bilan moslashtirish")}
				onContinue={handleContinue}
				onRepeat={handleRepeat}
				showConfetti={true}
				className={className}
			/>
		);
	}

	return (
		<div
			className={`flex flex-col items-center min-h-[80vh] pt-6 px-4 ${className}`}
		>
			{/* Card counter */}
			<div className="text-center mb-5">
				<span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-full text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wide">
					<span className="text-indigo-500 dark:text-indigo-400">
						{swipedCount + 1}
					</span>
					<span>/</span>
					<span>{cards.length}</span>
				</span>
			</div>

			{/* Swipeable card deck */}
			<div className="relative" style={{ width: CARD_WIDTH, height: CARD_HEIGHT }}>
				{displayCards.map((cardItem) => {
					const cardData = cardItem.card;
					if (!cardData) return null;
					if (swipedIds.has(cardItem.id)) return null;

					const isFlipped = flippedCards.has(cardItem.id);
					const sourceText = cardData.source_lexeme?.text || '';
					const targetText = cardData.target_lexeme?.text || '';
					const targetSynonyms = cardData.target_lexeme?.synonyms ?? [];
					const pronunciation = cardData.source_lexeme?.pronunciation;
					const wordType = cardData.source_lexeme?.word_type;
					const sourceAudio = cardData.source_lexeme?.audio_file;
					const targetAudio = cardData.target_lexeme?.audio_file;
					const sourceDefinition = cardData.source_lexeme?.definition;
					const examples = cardData.source_lexeme?.examples;
					const imageFileId = cardData.image_file_id;
					const imageFile = cardData.image_file;
					const hasImage = !!(imageFileId || imageFile);

					return (
						<TinderCard
							key={cardItem.id}
							className="absolute top-0 left-0"
							onSwipe={(dir) => handleSwipe(dir, cardItem.id)}
							onCardLeftScreen={() => {}}
							swipeRequirementType="position"
							swipeThreshold={100}
						>
							<div
								className="cursor-pointer select-none"
								style={{
									width: CARD_WIDTH,
									height: CARD_HEIGHT,
									perspective: '1000px',
								}}
								onClick={(e) => toggleFlip(cardItem.id, e)}
							>
								<div
									className="relative w-full h-full"
									style={{
										transformStyle: 'preserve-3d',
										transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
										transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
									}}
								>
									{/* ═══════════ FRONT SIDE ═══════════ */}
									<div
										className="absolute inset-0 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/60 dark:border-slate-700/60 shadow-[0_4px_24px_rgba(0,0,0,0.06)] overflow-hidden flex flex-col"
										style={{ backfaceVisibility: 'hidden' }}
									>
										{/* Word content + centered image */}
										<div className="flex-1 flex flex-col items-center justify-center px-6 gap-3">
											{/* Image - medium centered */}
											{hasImage && (
												<div className="w-24 h-24 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 shadow-sm ring-1 ring-slate-200/60 dark:ring-slate-700/60">
													<CardImage
														imageFileId={imageFileId}
														file={imageFile}
														alt={sourceText}
														className="w-full h-full object-cover"
													/>
												</div>
											)}

											<h2 className="text-3xl sm:text-4xl font-bold text-slate-800 dark:text-slate-100 text-center leading-tight">
												{sourceText}
											</h2>

											{pronunciation && (
												<p className="text-slate-400 dark:text-slate-500 text-sm italic">
													{pronunciation}
												</p>
											)}

											{wordType && (
												<span className="mt-1 px-3 py-0.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-500 dark:text-indigo-400 rounded-full text-[11px] font-semibold uppercase tracking-wider">
													{wordType}
												</span>
											)}
										</div>

										{/* Audio button */}
										{sourceAudio && (
											<div
												className="flex justify-center pb-3"
												onClick={(e) => e.stopPropagation()}
											>
												<div className="p-2.5 bg-indigo-50 dark:bg-indigo-900/30 rounded-full hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors">
													<AudioPlayer file={sourceAudio} autoPlay={false} />
												</div>
											</div>
										)}

										{/* Tap to reveal */}
										<div className="pb-5 text-center">
											<span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-widest">
												{t("Tarjimasini ko'rish")} ↓
											</span>
										</div>
									</div>

									{/* ═══════════ BACK SIDE ═══════════ */}
									<div
										className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 rounded-3xl flex flex-col overflow-hidden text-white"
										style={{
											backfaceVisibility: 'hidden',
											transform: 'rotateY(180deg)',
										}}
									>
										{/* Top bar: source word + audio */}
										<div className="flex items-center justify-between px-5 pt-4 pb-2">
											<div className="flex items-center gap-2 min-w-0">
												<p className="text-white/70 text-sm font-medium truncate">
													{sourceText}
												</p>
												{pronunciation && (
													<p className="text-white/40 text-xs italic shrink-0">
														{pronunciation}
													</p>
												)}
											</div>
											{sourceAudio && (
												<div className="shrink-0" onClick={(e) => e.stopPropagation()}>
													<AudioPlayer file={sourceAudio} autoPlay={false} />
												</div>
											)}
										</div>

										<div className="w-[calc(100%-40px)] mx-auto h-px bg-white/10" />

										{/* Translation */}
										<div className="px-5 pt-3 pb-1">
											<h2 className="text-3xl font-bold text-white leading-tight">
												{targetText}
											</h2>
											{targetAudio && (
												<div
													className="mt-2 inline-flex"
													onClick={(e) => e.stopPropagation()}
												>
													<div className="p-1.5 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
														<AudioPlayer file={targetAudio} autoPlay={false} />
													</div>
												</div>
											)}
											{targetSynonyms.length > 0 && (
												<div className="mt-2 flex flex-wrap gap-1.5">
													{targetSynonyms.map((syn) => (
														<span
															key={syn}
															className="inline-block rounded-full bg-white/10 px-2 py-0.5 text-[12px] text-white/80"
														>
															{syn}
														</span>
													))}
												</div>
											)}
										</div>

										{/* Image thumbnail + Definition row */}
										{(hasImage || sourceDefinition) && (
											<div className="flex items-start gap-3 mx-5 mt-2 p-3 bg-white/[0.08] rounded-xl border border-white/5">
												{hasImage && (
													<div className="shrink-0 w-14 h-14 rounded-lg overflow-hidden bg-white/10">
														<CardImage
															imageFileId={imageFileId}
															file={imageFile}
															alt={sourceText}
															className="w-full h-full object-cover"
														/>
													</div>
												)}
												{sourceDefinition && (
													<div className="min-w-0 flex-1">
														<p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">
															{t("Ta'rif")}
														</p>
														<p className="text-[13px] text-white/80 leading-relaxed line-clamp-3">
															{sourceDefinition}
														</p>
													</div>
												)}
											</div>
										)}

										{/* Scrollable examples */}
										{examples && examples.length > 0 && (
											<div
												className="flex-1 mx-5 mt-2 mb-1 overflow-y-auto"
												style={{
													scrollbarWidth: 'thin',
													scrollbarColor: 'rgba(255,255,255,0.15) transparent',
												}}
												onClick={(e) => e.stopPropagation()}
												onTouchStart={(e) => e.stopPropagation()}
											>
												<p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2 sticky top-0 bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 pb-1">
													{t('Misollar')}
												</p>
												<div className="space-y-2 pb-1">
													{examples.map((example, i) => (
														<div
															key={i}
															className="p-2.5 bg-white/[0.07] rounded-xl border border-white/5"
														>
															<p className="text-[13px] italic text-white/90 leading-relaxed">
																&ldquo;
																{example.sentence}
																&rdquo;
															</p>
															{example.translation && (
																<p className="text-[11px] text-white/50 mt-1 leading-relaxed">
																	{example.translation}
																</p>
															)}
														</div>
													))}
												</div>
											</div>
										)}

										{/* Swipe hint */}
										<div className="py-3 text-center shrink-0">
											<span className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">
												← {t('Suring')} →
											</span>
										</div>
									</div>
								</div>
							</div>
						</TinderCard>
					);
				})}
			</div>

			{/* Instruction */}
			<div className="text-center mt-8">
				<p className="text-xs text-slate-400 dark:text-slate-500">
					{t("Kartani bosing → tarjimasini ko'ring → suring")}
				</p>
			</div>
		</div>
	);
}
