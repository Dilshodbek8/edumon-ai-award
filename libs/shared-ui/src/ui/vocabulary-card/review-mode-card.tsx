import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import type { VocabularyCardResponseDto } from '@esm-front/shared';
import { AudioPlayer } from './review-audio-player';
import { CardImage } from './card-image';
import { extractExamplesFromLexeme } from './vocabulary-card-types';
import { useKeyboardShortcuts } from './use-keyboard-shortcuts';
import { formatInterval } from './format-interval';

export interface IntervalPreviews {
	again_interval: number;
	hard_interval: number;
	good_interval: number;
	easy_interval: number;
	again_minutes: number;
}

interface Props {
	card: VocabularyCardResponseDto;
	onReview: (rating: 'AGAIN' | 'HARD' | 'GOOD' | 'EASY') => void;
	isSubmitting?: boolean;
	onShowAnswer?: () => void;
	intervalPreviews?: IntervalPreviews;
	previewMode?: boolean;
}

const CARD_WIDTH = 340;
const CARD_HEIGHT = 530;

/**
 * REVIEW MODE - Anki-style spaced repetition card
 *
 * Front: Image, word, pronunciation, word type, audio
 * Back: Translation, definition, examples, audio
 * Rating buttons appear below the card after flip
 * Keyboard: Space to reveal, 1-4 to rate
 */
export function ReviewModeCard({
	card,
	onReview,
	isSubmitting = false,
	onShowAnswer,
	intervalPreviews,
	previewMode = false,
}: Props) {
	const { t } = useTranslation();
	const [isFlipped, setIsFlipped] = useState(false);

	// Extract card data
	const sourceText = card.source_lexeme?.text || '';
	const targetText = card.target_lexeme?.text || '';
	const pronunciation = card.source_lexeme?.pronunciation;
	const wordType = card.source_lexeme?.word_type;
	const sourceAudioFileId = card.source_lexeme?.audio_file_id;
	const sourceAudio = card.source_lexeme?.audio_file;
	const targetAudioFileId = card.target_lexeme?.audio_file_id;
	const targetAudio = card.target_lexeme?.audio_file;
	const imageFile = card.source_lexeme?.concept?.image;
	const imageFileId = card.source_lexeme?.concept?.image_id;
	const hasImage = !!(imageFileId || imageFile);
	const hasSourceAudio = !!(sourceAudioFileId || sourceAudio);
	const hasTargetAudio = !!(targetAudioFileId || targetAudio);
	const sourceDefinition = card.source_lexeme?.definitions?.[0]?.definition;

	const targetLangCode =
		card.target_lexeme?.language_code || card.target_language_code;
	// Synonyms = other target-language lexemes on the same concept (also accepted)
	const targetSynonyms = (card.target_lexeme?.concept?.lexemes ?? [])
		.filter(
			(l) =>
				l.language_code === targetLangCode &&
				l.id !== card.target_lexeme?.id &&
				l.text?.toLowerCase() !== targetText.toLowerCase(),
		)
		.map((l) => l.text);
	const examples = card.source_lexeme
		? extractExamplesFromLexeme(card.source_lexeme, targetLangCode)
		: undefined;

	const handleShowAnswer = useCallback(() => {
		setIsFlipped(true);
		onShowAnswer?.();
	}, [onShowAnswer]);

	const handleReview = useCallback(
		(rating: 'AGAIN' | 'HARD' | 'GOOD' | 'EASY') => {
			onReview(rating);
			setTimeout(() => setIsFlipped(false), 300);
		},
		[onReview],
	);

	useKeyboardShortcuts({
		onSpace: () => {
			if (!isFlipped) handleShowAnswer();
		},
		on1: () => {
			if (isFlipped && !isSubmitting) handleReview('AGAIN');
		},
		on2: () => {
			if (isFlipped && !isSubmitting) handleReview('HARD');
		},
		on3: () => {
			if (isFlipped && !isSubmitting) handleReview('GOOD');
		},
		on4: () => {
			if (isFlipped && !isSubmitting) handleReview('EASY');
		},
		enabled: !previewMode,
	});

	const getIntervalLabel = (
		rating: 'AGAIN' | 'HARD' | 'GOOD' | 'EASY',
	): string | undefined => {
		if (!intervalPreviews) return undefined;
		switch (rating) {
			case 'AGAIN':
				return formatInterval(
					intervalPreviews.again_interval,
					intervalPreviews.again_minutes,
				);
			case 'HARD':
				return formatInterval(intervalPreviews.hard_interval);
			case 'GOOD':
				return formatInterval(intervalPreviews.good_interval);
			case 'EASY':
				return formatInterval(intervalPreviews.easy_interval);
		}
	};

	const ratingButtons = [
		{
			key: 'AGAIN' as const,
			label: t('Qayta'),
			shortcut: '1',
			color: 'text-red-500 dark:text-red-400',
			hoverBg:
				'hover:bg-red-50 dark:hover:bg-red-950/30 active:bg-red-100 dark:active:bg-red-950/50',
			borderColor: 'hover:border-red-300 dark:hover:border-red-700',
		},
		{
			key: 'HARD' as const,
			label: t('Qiyin'),
			shortcut: '2',
			color: 'text-orange-500 dark:text-orange-400',
			hoverBg:
				'hover:bg-orange-50 dark:hover:bg-orange-950/30 active:bg-orange-100 dark:active:bg-orange-950/50',
			borderColor: 'hover:border-orange-300 dark:hover:border-orange-700',
		},
		{
			key: 'GOOD' as const,
			label: t('Yaxshi'),
			shortcut: '3',
			color: 'text-emerald-500 dark:text-emerald-400',
			hoverBg:
				'hover:bg-emerald-50 dark:hover:bg-emerald-950/30 active:bg-emerald-100 dark:active:bg-emerald-950/50',
			borderColor: 'hover:border-emerald-300 dark:hover:border-emerald-700',
		},
		{
			key: 'EASY' as const,
			label: t('Oson'),
			shortcut: '4',
			color: 'text-blue-500 dark:text-blue-400',
			hoverBg:
				'hover:bg-blue-50 dark:hover:bg-blue-950/30 active:bg-blue-100 dark:active:bg-blue-950/50',
			borderColor: 'hover:border-blue-300 dark:hover:border-blue-700',
		},
	];

	return (
		<div className="flex flex-col items-center pt-6 px-4">
			{/* Flippable card */}
			<div
				className="cursor-pointer select-none"
				style={{
					width: CARD_WIDTH,
					height: CARD_HEIGHT,
					perspective: '1000px',
				}}
				onClick={() => {
					if (previewMode) {
						setIsFlipped((prev) => !prev);
					} else if (!isFlipped) {
						handleShowAnswer();
					}
				}}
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
						{/* Gradient accent - amber/orange for review cards */}
						<div className="h-1.5 bg-gradient-to-r from-amber-400 via-orange-500 to-red-500" />

						{/* Word content */}
						<div className="flex-1 flex flex-col items-center justify-center px-6 gap-3">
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
								<span className="mt-1 px-3 py-0.5 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-full text-[11px] font-semibold uppercase tracking-wider">
									{wordType}
								</span>
							)}
						</div>

						{/* Audio button */}
						{hasSourceAudio && (
							<div
								className="flex justify-center pb-3"
								onClick={(e) => e.stopPropagation()}
							>
								<div className="p-2.5 bg-amber-50 dark:bg-amber-900/30 rounded-full hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors">
									<AudioPlayer
										audioFileId={sourceAudioFileId}
										file={sourceAudio}
										autoPlay={false}
									/>
								</div>
							</div>
						)}

						{/* Tap to reveal hint */}
						<div className="pb-5 text-center">
							<span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-widest">
								{t("Javobni ko'rish")} ↓
							</span>
						</div>
					</div>

					{/* ═══════════ BACK SIDE ═══════════ */}
					<div
						className="absolute inset-0 bg-gradient-to-br from-amber-600 via-orange-700 to-red-800 rounded-3xl flex flex-col overflow-hidden text-white"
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
							{hasSourceAudio && (
								<div className="shrink-0" onClick={(e) => e.stopPropagation()}>
									<AudioPlayer
										audioFileId={sourceAudioFileId}
										file={sourceAudio}
										autoPlay={false}
									/>
								</div>
							)}
						</div>

						<div className="w-[calc(100%-40px)] mx-auto h-px bg-white/10" />

						{/* Translation */}
						<div className="px-5 pt-3 pb-1">
							<h2 className="text-3xl font-bold text-white leading-tight">
								{targetText}
							</h2>
							{hasTargetAudio && (
								<div className="mt-2 inline-flex" onClick={(e) => e.stopPropagation()}>
									<div className="p-1.5 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
										<AudioPlayer
											audioFileId={targetAudioFileId}
											file={targetAudio}
											autoPlay={false}
										/>
									</div>
								</div>
							)}
							{targetSynonyms.length > 0 && (
								<div className="mt-2 flex flex-wrap items-center gap-1.5">
									{targetSynonyms.map((syn) => (
										<span
											key={syn}
											className="rounded-md border border-white/10 bg-white/[0.08] px-2 py-0.5 text-sm text-white/70"
										>
											{syn}
										</span>
									))}
								</div>
							)}
						</div>

						{/* Image + Definition row */}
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
								<p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2 sticky top-0 bg-gradient-to-br from-amber-600 via-orange-700 to-red-800 pb-1">
									{t('Misollar')}
								</p>
								<div className="space-y-2 pb-1">
									{examples.map((example, i) => (
										<div
											key={i}
											className="p-2.5 bg-white/[0.07] rounded-xl border border-white/5"
										>
											<p className="text-[13px] italic text-white/90 leading-relaxed">
												&ldquo;{example.sentence}&rdquo;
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

						{/* Keyboard hint */}
						{!previewMode && (
							<div className="py-3 text-center shrink-0">
								<span className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">
									1-4 {t('baholash')}
								</span>
							</div>
						)}
					</div>
				</div>
			</div>

			{/* Rating buttons below card - only visible when flipped, hidden in preview */}
			<AnimatePresence>
				{isFlipped && !previewMode && (
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: 20 }}
						transition={{ duration: 0.3, delay: 0.2 }}
						className="mt-5 w-full"
						style={{ maxWidth: CARD_WIDTH }}
					>
						<div className="grid grid-cols-4 gap-2">
							{ratingButtons.map(
								({ key, label, shortcut, color, hoverBg, borderColor }) => (
									<button
										key={key}
										type="button"
										onClick={() => handleReview(key)}
										disabled={isSubmitting}
										className={`flex flex-col items-center gap-1 py-3 px-1 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 ${hoverBg} ${borderColor} transition-all disabled:opacity-50 shadow-sm`}
									>
										<span className={`text-sm font-semibold ${color}`}>{label}</span>
										{intervalPreviews && (
											<span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">
												{getIntervalLabel(key)}
											</span>
										)}
										<span className="text-[10px] text-slate-300 dark:text-slate-600">
											{shortcut}
										</span>
									</button>
								),
							)}
						</div>
					</motion.div>
				)}
			</AnimatePresence>

			{/* Tap/Space hint when not flipped */}
			{!isFlipped && !previewMode && (
				<div className="mt-6 text-center">
					<p className="text-xs text-slate-400 dark:text-slate-500">
						{t('Kartani bosing yoki')}{' '}
						<kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[10px] font-mono">
							Space
						</kbd>{' '}
						{t('bosing')}
					</p>
				</div>
			)}
		</div>
	);
}
