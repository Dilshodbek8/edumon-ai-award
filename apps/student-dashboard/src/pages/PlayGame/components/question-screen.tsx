import { Button, Card, CardContent, cn } from '@esm-front/shared-ui';
import {
	CheckCircle2,
	Clock,
	CornerDownLeft,
	Flame,
	Maximize2,
	Minimize2,
	Pause,
	XCircle,
	Zap,
} from 'lucide-react';
import { type FC, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AnswerResult, CurrentCard } from '../types';
import { FeverMeter } from './fever-meter';

interface Props {
	readonly card: CurrentCard;
	readonly onSubmitAnswer: (answer: string, responseTimeMs: number) => void;
	readonly isPaused: boolean;
	readonly answerFeedback?: AnswerResult | null;
	readonly gameMode?: string;
	readonly streak?: number;
}

/** Multiplier tier boundaries — a feedback on these streaks is a level-up. */
const TIER_STREAKS = [3, 5, 8, 13];

export const QuestionScreen: FC<Props> = ({
	card,
	onSubmitAnswer,
	isPaused,
	answerFeedback,
	gameMode,
	streak = 0,
}) => {
	const { t } = useTranslation();
	const [selectedLabel, setSelectedLabel] = useState<string>('');
	const [typedAnswer, setTypedAnswer] = useState<string>('');
	const [timeLeft, setTimeLeft] = useState<number>(card.timeLimitSeconds);
	const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
	const startTimeRef = useRef<number>(Date.now());
	const selectedAnswerTextRef = useRef<string>('');
	const inputRef = useRef<HTMLInputElement>(null);
	const [isFullscreen, setIsFullscreen] = useState<boolean>(
		() => !!document.fullscreenElement,
	);

	const isFever = gameMode === 'STREAK_FEVER';

	// Track native fullscreen state (Esc exits without a click)
	useEffect(() => {
		const onChange = () => setIsFullscreen(!!document.fullscreenElement);
		document.addEventListener('fullscreenchange', onChange);
		return () => document.removeEventListener('fullscreenchange', onChange);
	}, []);

	const toggleFullscreen = () => {
		if (document.fullscreenElement) {
			document.exitFullscreen().catch(() => undefined);
		} else {
			document.documentElement.requestFullscreen().catch(() => undefined);
		}
	};

	// Reset state when card changes
	useEffect(() => {
		setSelectedLabel('');
		setTypedAnswer('');
		selectedAnswerTextRef.current = '';
		setIsSubmitted(false);
		setTimeLeft(card.timeLimitSeconds);
		startTimeRef.current = Date.now();
	}, [card.card.id, card.timeLimitSeconds]);

	// Typed mode is a speed game: the keyboard must be ready on every card
	// without a tap. Refocus on card change and when feedback clears.
	useEffect(() => {
		if (card.card.questionType === 'TYPE' && !answerFeedback && !isPaused) {
			inputRef.current?.focus();
		}
	}, [card.card.id, card.card.questionType, answerFeedback, isPaused]);

	// Timer countdown
	useEffect(() => {
		if (isPaused || isSubmitted) return;

		const timer = setInterval(() => {
			setTimeLeft((prev) => {
				if (prev <= 1) {
					// Time's up - auto submit with current answer (may be empty string)
					if (!isSubmitted) {
						const responseTimeMs = Date.now() - startTimeRef.current;
						setIsSubmitted(true);
						onSubmitAnswer(selectedAnswerTextRef.current, responseTimeMs);
					}
					return 0;
				}
				return prev - 1;
			});
		}, 1000);

		return () => clearInterval(timer);
	}, [isPaused, isSubmitted, onSubmitAnswer]);

	const urgency =
		timeLeft <= 5 ? 'critical' : timeLeft <= 10 ? 'warning' : 'calm';
	const progressPercentage = (timeLeft / card.timeLimitSeconds) * 100;

	if (isPaused) {
		return (
			<div className="flex min-h-[100dvh] items-center justify-center p-4">
				<Card className="w-full max-w-2xl">
					<CardContent className="flex flex-col items-center justify-center py-12">
						<div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
							<Pause className="h-8 w-8 text-muted-foreground" />
						</div>
						<h2 className="mb-2 font-semibold text-2xl">{t("O'yin to'xtatildi")}</h2>
						<p className="text-center text-muted-foreground">
							{t("O'qituvchi o'yinni davom ettirishini kuting...")}
						</p>
					</CardContent>
				</Card>
			</div>
		);
	}

	const submitTyped = () => {
		if (isSubmitted || !typedAnswer.trim()) return;
		const responseTimeMs = Date.now() - startTimeRef.current;
		setIsSubmitted(true);
		onSubmitAnswer(typedAnswer.trim(), responseTimeMs);
	};

	const feedbackIsTierUp =
		answerFeedback?.wasCorrect && TIER_STREAKS.includes(answerFeedback.newStreak);

	return (
		<div className="flex min-h-[100dvh] flex-col items-center justify-center p-4">
			<div className="w-full max-w-3xl">
				{/* Top zone: counter + fullscreen + timer */}
				<div className="mb-2 flex items-center justify-between gap-3">
					<span className="rounded-full bg-muted px-3 py-1 font-semibold text-muted-foreground text-sm tabular-nums">
						{card.cardSequenceNumber} / {card.totalCards}
					</span>
					<div className="flex items-center gap-2">
						<button
							type="button"
							onClick={toggleFullscreen}
							aria-label={isFullscreen ? t('Kichraytirish') : t("To'liq ekran")}
							className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
						>
							{isFullscreen ? (
								<Minimize2 className="h-4 w-4" />
							) : (
								<Maximize2 className="h-4 w-4" />
							)}
						</button>
						<div
							className={cn(
								'flex items-center gap-1.5 rounded-full px-3 py-1 font-bold text-lg tabular-nums transition-colors',
								urgency === 'calm' && 'bg-primary/10 text-primary',
								urgency === 'warning' &&
									'bg-amber-500/15 text-amber-600 dark:text-amber-300',
								urgency === 'critical' &&
									'bg-rose-500/15 text-rose-600 motion-safe:animate-pulse dark:text-rose-300',
							)}
						>
							<Clock className="h-4 w-4" />
							{timeLeft}s
						</div>
					</div>
				</div>
				<div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-muted">
					<div
						className={cn(
							'h-full rounded-full transition-all duration-1000 ease-linear',
							urgency === 'calm' && 'bg-primary',
							urgency === 'warning' && 'bg-amber-500',
							urgency === 'critical' && 'bg-rose-500',
						)}
						style={{ width: `${progressPercentage}%` }}
					/>
				</div>

				{/* Fever combo strip — Streak Fever's signature, absent in Showdown */}
				{isFever && (
					<div className="mb-4">
						<FeverMeter streak={streak} />
					</div>
				)}

				{/* Question card + feedback overlay share one container: no layout swap */}
				<div className="relative">
					<Card
						className={cn(
							'w-full rounded-3xl shadow-xl transition-opacity duration-200',
							answerFeedback && 'opacity-30',
						)}
					>
						<CardContent className="space-y-6 p-6 sm:p-8">
							<h1 className="text-balance text-center font-extrabold text-4xl tracking-tight lg:text-5xl">
								{card.card.front}
							</h1>

							{card.card.exampleSentence && (
								<div className="rounded-xl bg-muted/50 p-4 text-center">
									<p className="mb-1 text-muted-foreground text-xs font-medium uppercase tracking-wide">
										{t('Misol jumla')}
									</p>
									<p className="text-lg italic">{card.card.exampleSentence}</p>
								</div>
							)}

							{card.card.definition && (
								<div className="rounded-xl bg-muted/50 p-4 text-center">
									<p className="mb-1 text-muted-foreground text-xs font-medium uppercase tracking-wide">
										{t("Ta'rif")}
									</p>
									<p className="text-lg italic">{card.card.definition}</p>
								</div>
							)}

							{card.card.imageUrl && (
								<div className="flex justify-center">
									<div className="relative aspect-video w-full max-w-md overflow-hidden rounded-xl border">
										<picture>
											<source
												srcSet={card.card.imageUrl?.replace(/\.(jpg|jpeg|png)$/i, '.webp')}
												type="image/webp"
											/>
											<source srcSet={card.card.imageUrl} type="image/jpeg" />
											<img
												src={card.card.imageUrl}
												alt={t('Kartochka rasmi')}
												className="h-full w-full object-cover"
												onError={(e) => {
													e.currentTarget.style.display = 'none';
												}}
												loading="lazy"
												decoding="async"
											/>
										</picture>
									</div>
								</div>
							)}

							{card.card.questionType === 'TYPE' ? (
								<form
									onSubmit={(e) => {
										e.preventDefault();
										submitTyped();
									}}
									className="flex flex-col items-center gap-3 pt-2"
								>
									<input
										ref={inputRef}
										data-testid="typed-answer-input"
										value={typedAnswer}
										onChange={(e) => {
											setTypedAnswer(e.target.value);
											selectedAnswerTextRef.current = e.target.value;
										}}
										disabled={isSubmitted}
										// biome-ignore lint/a11y/noAutofocus: speed game — keyboard must be ready instantly
										autoFocus
										autoComplete="off"
										autoCorrect="off"
										autoCapitalize="off"
										spellCheck={false}
										enterKeyHint="send"
										className={cn(
											'h-14 w-full max-w-md rounded-2xl border-2 bg-background px-4 text-center font-semibold text-2xl outline-none transition-colors',
											'border-input focus:border-primary focus:ring-2 focus:ring-primary/20',
											'disabled:opacity-60',
										)}
										placeholder={t('Javobni yozing...')}
									/>
									<Button
										type="submit"
										size="lg"
										className="h-12 min-w-44 rounded-xl font-semibold text-base"
										disabled={isSubmitted || !typedAnswer.trim()}
									>
										{t('Yuborish')}
									</Button>
									<p className="flex items-center gap-1 text-muted-foreground text-xs">
										<CornerDownLeft className="h-3 w-3" />
										Enter — {t('Yuborish')}
									</p>
								</form>
							) : (
								<div className="space-y-3 pt-2">
									<div className="grid grid-cols-1 gap-3 md:grid-cols-2">
										{card.card.options.map((option) => {
											const isSelected = selectedLabel === option.label;
											return (
												<button
													key={option.label}
													type="button"
													onClick={() => {
														if (isSubmitted) return;
														setSelectedLabel(option.label);
														selectedAnswerTextRef.current = option.text;
														const responseTimeMs = Date.now() - startTimeRef.current;
														setIsSubmitted(true);
														onSubmitAnswer(option.text, responseTimeMs);
													}}
													disabled={isSubmitted}
													className={cn(
														'flex items-center gap-3 rounded-2xl border-2 px-5 py-4 text-left transition-all',
														'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
														isSelected
															? 'border-primary bg-primary/5'
															: 'border-input hover:border-primary/40 hover:bg-muted/50',
														isSubmitted && !isSelected && 'opacity-50',
													)}
												>
													<span
														className={cn(
															'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-bold',
															isSelected
																? 'bg-primary text-primary-foreground'
																: 'bg-muted text-muted-foreground',
														)}
													>
														{option.label}
													</span>
													<span className="font-medium text-lg leading-snug">
														{option.text}
													</span>
												</button>
											);
										})}
									</div>
									<p className="text-center text-muted-foreground text-sm">
										{t("Tezroq javob berganingiz uchun ko'proq ball olasiz!")}
									</p>
								</div>
							)}
						</CardContent>
					</Card>

					{/* Feedback overlay — same container, no full-screen jank */}
					{answerFeedback && (
						<div className="absolute inset-0 z-10 flex items-center justify-center p-4">
							<div
								className={cn(
									'w-full max-w-md rounded-3xl border-2 bg-card p-8 text-center shadow-2xl',
									'motion-safe:animate-in motion-safe:zoom-in-95 motion-safe:duration-200',
									answerFeedback.wasCorrect
										? 'border-emerald-500/60'
										: 'border-rose-500/60',
								)}
							>
								{answerFeedback.wasCorrect ? (
									<>
										<div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15">
											<CheckCircle2 className="h-9 w-9 text-emerald-600 dark:text-emerald-400" />
										</div>
										<h2 className="font-bold text-2xl text-emerald-600 dark:text-emerald-400">
											{feedbackIsTierUp
												? `FEVER ×${answerFeedback.breakdown.multiplier}!`
												: t("To'g'ri!")}
										</h2>
									</>
								) : (
									<>
										<div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-rose-500/15">
											<XCircle className="h-9 w-9 text-rose-600 dark:text-rose-400" />
										</div>
										<h2 className="font-bold text-2xl text-rose-600 dark:text-rose-400">
											{t("Noto'g'ri")}
										</h2>
										<p className="mt-1 text-muted-foreground">
											{t("To'g'ri javob")}:{' '}
											<span className="font-bold text-emerald-600 dark:text-emerald-400">
												{answerFeedback.correctAnswer}
											</span>
										</p>
									</>
								)}

								{answerFeedback.pointsEarned > 0 && (
									<div className="mt-4 space-y-1">
										{/* Fever math: show how the multiplier built the score */}
										{isFever && answerFeedback.breakdown.multiplier > 1 && (
											<p className="text-muted-foreground text-sm tabular-nums">
												{answerFeedback.breakdown.base +
													answerFeedback.breakdown.speedBonus +
													answerFeedback.breakdown.streakBonus}{' '}
												× {answerFeedback.breakdown.multiplier}
											</p>
										)}
										<div className="flex items-center justify-center gap-1.5">
											<Zap className="h-6 w-6 text-amber-500" />
											<span className="font-extrabold text-3xl text-primary tabular-nums">
												+{answerFeedback.pointsEarned}
											</span>
											<span className="text-muted-foreground">{t('ball')}</span>
										</div>
									</div>
								)}

								{answerFeedback.newStreak >= 2 && (
									<p className="mt-3 flex items-center justify-center gap-1 font-semibold text-lg text-orange-600 dark:text-orange-400">
										<Flame className="h-5 w-5 fill-orange-500 text-orange-500" />
										{answerFeedback.newStreak}x {t('seriya')}
									</p>
								)}
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
};
