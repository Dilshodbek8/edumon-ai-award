import {
	useVocabularyReviewControllerGetCourseCardsDetail,
	useVocabularyReviewControllerGetGroupCards,
	type CardProgressWithCardResponseDto,
} from '@esm-front/shared';
import {
	Button,
	Card,
	CardContent,
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
	Skeleton,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from '@esm-front/shared-ui';
import {
	ArrowLeft,
	BookA,
	Brain,
	ChevronDown,
	Dumbbell,
	GraduationCap,
	Layers,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { useQueryState } from 'nuqs';
import {
	vocabularyGroupParser,
	vocabularyTabParser,
} from '../../../hooks/query-params';
import { routePaths } from '../../../routes/route-paths';
import { useStudentStore } from '../../../store/student-store';
import { TrainTab } from './train-tab';
import { GroupPracticeOverlay } from './group-practice-overlay';
import {
	MiniAudioPlayer as AudioPlayer,
	CardImage,
} from '../../../components/vocabulary';
import { extractExamplesFromLexeme } from '../../../components/vocabulary/types';
import {
	DISPLAY_FONT,
	EmptyState,
	InkRule,
	MONO_FONT,
	SectionLabel,
	WORD_STATE_META,
	revealStyle,
} from './vocab-ui';

const PAGE_SIZE = 20;

// ===== Helper functions =====

function getWordTypeLabel(type: string, t: (key: string) => string) {
	const labels: Record<string, string> = {
		NOUN: t('Ot'),
		VERB: t("Fe'l"),
		ADJECTIVE: t('Sifat'),
		ADVERB: t('Ravish'),
		INTERJECTION: t('Undov'),
		PRONOUN: t('Olmosh'),
	};
	return labels[type] || type;
}

function getDifficultyColor(difficulty: string) {
	switch (difficulty) {
		case 'BEGINNER':
			return 'bg-green-50 text-green-700 border-green-200 dark:bg-green-950/30 dark:text-green-400 dark:border-green-800';
		case 'INTERMEDIATE':
			return 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950/30 dark:text-yellow-400 dark:border-yellow-800';
		case 'ADVANCED':
			return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-800';
		default:
			return '';
	}
}

function getDifficultyLabel(difficulty: string, t: (key: string) => string) {
	const labels: Record<string, string> = {
		BEGINNER: t("Boshlang'ich"),
		INTERMEDIATE: t("O'rta"),
		ADVANCED: t('Murakkab'),
	};
	return labels[difficulty] || difficulty;
}

function getWordStateLabel(state: string, t: (key: string) => string) {
	const labels: Record<string, string> = {
		NEW: t('Yangi'),
		LEARNING: t("O'rganilmoqda"),
		MEMORIZING: t('Takrorlanmoqda'),
		MASTERED: t("O'zlashtirilgan"),
	};
	return labels[state] || state;
}

// ===== Word Card =====

function WordCard({
	cardProgress,
	index = 0,
}: {
	cardProgress: CardProgressWithCardResponseDto;
	index?: number;
}) {
	const { t } = useTranslation();
	const card = cardProgress.card;
	if (!card) return null;

	const sourceText = card.source_lexeme?.text || '';
	const targetText = card.target_lexeme?.text || '';
	const pronunciation = card.source_lexeme?.pronunciation;
	const wordType = card.source_lexeme?.word_type;
	const sourceAudioFileId = card.source_lexeme?.audio_file_id;
	const sourceAudio = card.source_lexeme?.audio_file;
	const imageFile = card.source_lexeme?.concept?.image;
	const imageFileId = card.source_lexeme?.concept?.image_id;
	const hasAudio = !!(sourceAudioFileId || sourceAudio);
	const hasImage = !!(imageFileId || imageFile);
	const difficulty = card.difficulty_level;
	const wordState = cardProgress.word_state;
	const stateMeta = wordState ? WORD_STATE_META[wordState] : undefined;

	const targetLangCode =
		card.target_lexeme?.language_code || card.target_language_code;
	const examples = card.source_lexeme
		? extractExamplesFromLexeme(card.source_lexeme as any, targetLangCode)
		: undefined;
	// Synonyms = other target-language lexemes on the concept ("also accepted").
	const targetSynonyms = ((card.target_lexeme as any)?.concept?.lexemes ?? [])
		.filter(
			(l: any) =>
				l.language_code === targetLangCode &&
				(l.text || '').toLowerCase() !== targetText.toLowerCase(),
		)
		.map((l: any) => l.text as string);

	return (
		<article
			style={revealStyle(index, 40)}
			className="vocab-reveal group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card p-4 sm:p-5 transition-all duration-300 hover:border-primary/30 hover:shadow-[0_18px_40px_-28px_hsl(var(--primary)/0.5)]"
		>
			{/* Ink margin: a violet rule that blooms on hover, like a dictionary tab. */}
			<span
				aria-hidden
				className="absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b from-primary/0 via-primary/50 to-primary/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
			/>

			<div className="flex items-start justify-between gap-3">
				<div className="min-w-0 flex-1">
					{/* Headword */}
					<div className="flex items-center gap-1.5">
						<h4
							style={{ fontFamily: DISPLAY_FONT, letterSpacing: '-0.02em' }}
							className="min-w-0 truncate text-xl sm:text-2xl font-semibold text-foreground"
						>
							{sourceText}
						</h4>
						{hasAudio && (
							<button
								type="button"
								className="-m-1 shrink-0 rounded-full p-1 text-muted-foreground/70 transition-colors hover:bg-primary/10 hover:text-primary"
								onClick={(e) => e.stopPropagation()}
								aria-label={t('Tinglash')}
							>
								<AudioPlayer
									audioFileId={sourceAudioFileId}
									file={sourceAudio}
									autoPlay={false}
								/>
							</button>
						)}
					</div>
					{/* Phonetics (mono) + part of speech (italic serif) */}
					{(pronunciation || wordType) && (
						<div className="mt-1 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
							{pronunciation && (
								<span
									style={{ fontFamily: MONO_FONT }}
									className="text-[11px] tracking-tight text-muted-foreground/80"
								>
									{pronunciation}
								</span>
							)}
							{wordType && (
								<span
									style={{ fontFamily: DISPLAY_FONT }}
									className="text-xs italic text-primary/70"
								>
									{getWordTypeLabel(wordType, t)}
								</span>
							)}
						</div>
					)}
				</div>
				{hasImage && (
					<div className="shrink-0 size-12 sm:size-14 overflow-hidden rounded-xl bg-muted ring-1 ring-border/60">
						<CardImage
							imageFileId={imageFileId}
							file={imageFile}
							alt={sourceText}
							className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
						/>
					</div>
				)}
			</div>

			{/* Gloss / translation */}
			<p className="mt-2.5 text-[15px] font-medium leading-snug text-foreground/90">
				{targetText}
			</p>
			{targetSynonyms.length > 0 && (
				<p className="mt-1 text-xs text-muted-foreground">
					<span className="italic">{t('shuningdek')}</span>{' '}
					{targetSynonyms.join(' · ')}
				</p>
			)}

			{/* Example — set as a serif citation with a hanging rule. */}
			{examples && examples.length > 0 && (
				<blockquote className="mt-3 border-l-2 border-primary/20 pl-3">
					<p
						style={{ fontFamily: DISPLAY_FONT }}
						className="text-sm italic leading-snug text-foreground/80"
					>
						&ldquo;{examples[0].sentence}&rdquo;
					</p>
					{examples[0].translation && (
						<p className="mt-0.5 text-xs text-muted-foreground">
							{examples[0].translation}
						</p>
					)}
				</blockquote>
			)}

			{/* Footer: state marginalia + difficulty */}
			<div className="mt-auto flex items-center justify-between gap-2 pt-4">
				{wordState && stateMeta ? (
					<span
						className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${stateMeta.text}`}
					>
						<span className={`h-1.5 w-1.5 rounded-full ${stateMeta.dot}`} />
						{getWordStateLabel(wordState, t)}
					</span>
				) : (
					<span />
				)}
				{difficulty && (
					<span
						className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${getDifficultyColor(difficulty)}`}
					>
						{getDifficultyLabel(difficulty, t)}
					</span>
				)}
			</div>
		</article>
	);
}

// ===== Cards Loading Skeleton =====

function CardsGridSkeleton() {
	return (
		<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
			{Array.from({ length: 3 }).map((_, i) => (
				<div
					key={i}
					className="space-y-3 rounded-2xl border border-border/70 bg-card p-4 sm:p-5"
				>
					<div className="flex items-start justify-between gap-3">
						<div className="flex-1 space-y-2">
							<Skeleton className="h-7 w-2/3" />
							<Skeleton className="h-3 w-2/5" />
						</div>
						<Skeleton className="size-12 shrink-0 rounded-xl sm:size-14" />
					</div>
					<Skeleton className="h-4 w-1/2" />
					<Skeleton className="h-10 w-full rounded-lg" />
					<div className="flex items-center justify-between pt-2">
						<Skeleton className="h-3 w-20" />
						<Skeleton className="h-4 w-14 rounded-full" />
					</div>
				</div>
			))}
		</div>
	);
}

// ===== Collapsible Group Section =====

function GroupSection({
	groupBy,
	themeId,
	deckId,
	name,
	cardCount,
	icon,
	studentId,
	courseId,
}: {
	groupBy: 'by_theme' | 'by_deck';
	themeId?: string | null;
	deckId?: string | null;
	name: string;
	cardCount: number;
	icon: React.ReactNode;
	studentId: string;
	courseId: string;
}) {
	const { t } = useTranslation();
	const [isOpen, setIsOpen] = useState(false);
	const [practiceOpen, setPracticeOpen] = useState(false);
	const [page, setPage] = useState(0);

	const { data: cardsData, isLoading: cardsLoading } =
		useVocabularyReviewControllerGetGroupCards(
			{
				student_id: studentId,
				course_id: courseId,
				group_by: groupBy,
				...(groupBy === 'by_theme' && themeId ? { theme_id: themeId } : {}),
				...(groupBy === 'by_deck' && deckId ? { deck_id: deckId } : {}),
				page: String(page),
				take: String(PAGE_SIZE),
			},
			{
				query: {
					enabled: isOpen,
				},
			},
		);

	const cards = cardsData?.data || [];
	const meta = cardsData?.meta;
	const totalPages = meta ? Math.ceil(meta.total / PAGE_SIZE) : 0;
	const hasMore = meta ? (page + 1) * PAGE_SIZE < meta.total : false;

	return (
		<>
			<Card className="overflow-hidden rounded-2xl border border-border/70 bg-card transition-colors duration-300 hover:border-primary/25">
				<Collapsible open={isOpen} onOpenChange={setIsOpen}>
					<CollapsibleTrigger asChild>
						<div className="flex cursor-pointer items-center gap-3 p-4 transition-colors hover:bg-primary/[0.03] sm:gap-4 sm:p-5">
							{/* Chapter marker */}
							<span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/[0.07] text-primary ring-1 ring-inset ring-primary/15 sm:size-12">
								{icon}
							</span>
							<div className="min-w-0 flex-1">
								<h3
									style={{ fontFamily: DISPLAY_FONT, letterSpacing: '-0.01em' }}
									className="truncate text-base font-semibold text-foreground sm:text-lg"
								>
									{name}
								</h3>
								<p
									style={{ fontFamily: MONO_FONT }}
									className="mt-0.5 text-[11px] uppercase tracking-wider text-muted-foreground"
								>
									{cardCount} {t("so'z")}
								</p>
							</div>
							{cardCount > 0 && (
								<Button
									size="sm"
									variant="ghost"
									className="shrink-0 gap-1.5 bg-primary/10 text-primary shadow-none hover:bg-primary/20 hover:text-primary"
									onClick={(e) => {
										// Don't toggle the collapsible — just open practice.
										e.stopPropagation();
										setPracticeOpen(true);
									}}
								>
									<Dumbbell className="h-3.5 w-3.5" />
									<span className="hidden sm:inline">{t('Mashq qilish')}</span>
								</Button>
							)}
							<ChevronDown
								className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-300 ${
									isOpen ? 'rotate-180' : ''
								}`}
							/>
						</div>
					</CollapsibleTrigger>

					<CollapsibleContent>
						<div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-3">
							{cardsLoading ? (
								<CardsGridSkeleton />
							) : cards.length === 0 ? (
								<p className="text-sm text-muted-foreground text-center py-6">
									{t("Bu guruhda so'zlar yo'q")}
								</p>
							) : (
								<>
									<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
										{cards.map((cp, i) => (
											<WordCard key={cp.id} cardProgress={cp} index={i} />
										))}
									</div>

									{totalPages > 1 && (
										<div className="flex items-center justify-center gap-3 mt-4">
											<Button
												variant="outline"
												size="sm"
												disabled={page === 0}
												onClick={() => setPage((p: number) => Math.max(0, p - 1))}
											>
												{t('Oldingi')}
											</Button>
											<span className="text-sm text-muted-foreground">
												{page + 1} / {totalPages}
											</span>
											<Button
												variant="outline"
												size="sm"
												disabled={!hasMore}
												onClick={() => setPage((p: number) => p + 1)}
											>
												{t('Keyingi')}
											</Button>
										</div>
									)}
								</>
							)}
						</div>
					</CollapsibleContent>
				</Collapsible>
			</Card>
			<GroupPracticeOverlay
				open={practiceOpen}
				onClose={() => setPracticeOpen(false)}
				groupBy={groupBy}
				themeId={themeId}
				deckId={deckId}
				name={name}
				studentId={studentId}
				courseId={courseId}
			/>
		</>
	);
}

// ===== Course Details Skeleton =====

function CourseDetailsSkeleton() {
	return (
		<div className="space-y-5 sm:space-y-6">
			<div className="space-y-3">
				<Skeleton className="h-4 w-32" />
				<Skeleton className="h-7 w-2/3 sm:h-8" />
				<div className="flex gap-3">
					<Skeleton className="h-5 w-20 rounded-full" />
					<Skeleton className="h-5 w-24 rounded-full" />
				</div>
			</div>
			<Skeleton className="h-10 w-full rounded-lg" />
			{Array.from({ length: 3 }).map((_, i) => (
				<div key={i} className="rounded-xl border bg-gray-50 dark:bg-background">
					<div className="p-4 sm:p-5">
						<div className="flex items-center gap-3 sm:gap-4">
							<Skeleton className="size-10 sm:size-12 rounded-full shrink-0" />
							<div className="flex-1 space-y-2">
								<Skeleton className="h-5 w-1/3" />
								<Skeleton className="h-3.5 w-1/5" />
							</div>
							<Skeleton className="h-5 w-16 rounded-full hidden sm:block" />
							<Skeleton className="h-5 w-5 shrink-0" />
						</div>
					</div>
				</div>
			))}
		</div>
	);
}

// ===== Main Component =====

export function CourseDetails() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { courseId } = useParams();
	const { studentData } = useStudentStore();

	const [mainTab, setMainTab] = useQueryState(
		'tab',
		vocabularyTabParser.withDefault('all-words'),
	);
	const [groupBy, setGroupBy] = useQueryState(
		'group',
		vocabularyGroupParser.withDefault('by_theme'),
	);

	const {
		data: courseData,
		isLoading,
		error,
	} = useVocabularyReviewControllerGetCourseCardsDetail({
		student_id: studentData!.student_id,
		course_id: courseId!,
		group_by: groupBy,
	});

	const handleMainTabChange = (value: string) => {
		setMainTab(value as typeof mainTab);
	};

	const handleGroupByChange = (value: string) => {
		const newGroupBy = value === 'lesson' ? 'by_theme' : 'by_deck';
		setGroupBy(newGroupBy);
	};

	const courseName = courseData?.course?.name || t('Kurs');

	if (isLoading) {
		return <CourseDetailsSkeleton />;
	}

	if (error) {
		return (
			<div className="space-y-5 sm:space-y-6">
				<div>
					<button
						type="button"
						onClick={() => navigate(routePaths.vocabulary)}
						className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-3"
					>
						<ArrowLeft className="h-4 w-4" />
						{t("Kurslar ro'yxatiga qaytish")}
					</button>
					<h1 className="font-medium text-lg sm:text-xl md:text-2xl">
						{courseName}
					</h1>
				</div>
				<Card>
					<CardContent className="flex flex-col items-center justify-center py-12">
						<p className="text-destructive">
							{t("So'zlarni yuklashda xatolik yuz berdi")}
						</p>
					</CardContent>
				</Card>
			</div>
		);
	}

	const groups = courseData?.groups || [];
	const totalWords = courseData?.total_cards ?? 0;

	return (
		<div className="space-y-5 sm:space-y-6">
			{/* Masthead */}
			<header className="vocab-reveal">
				<button
					type="button"
					onClick={() => navigate(routePaths.vocabulary)}
					className="group mb-4 flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
				>
					<ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
					{t("Kurslar ro'yxatiga qaytish")}
				</button>
				<SectionLabel marker="№">{t("Lug'at")}</SectionLabel>
				<h1
					style={{ fontFamily: DISPLAY_FONT, letterSpacing: '-0.025em' }}
					className="mt-3 text-2xl font-semibold leading-tight text-foreground sm:text-3xl md:text-4xl"
				>
					{courseName}
				</h1>
				<div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
					<span className="flex items-baseline gap-1.5">
						<span
							style={{ fontFamily: MONO_FONT }}
							className="text-base font-semibold text-foreground"
						>
							{totalWords}
						</span>
						{t("so'z")}
					</span>
					<span aria-hidden className="text-border">
						/
					</span>
					<span className="flex items-baseline gap-1.5">
						<span
							style={{ fontFamily: MONO_FONT }}
							className="text-base font-semibold text-foreground"
						>
							{groups.length}
						</span>
						{groupBy === 'by_theme' ? t('dars') : t("to'plam")}
					</span>
				</div>
				<InkRule className="mt-5" />
			</header>

			{/* Main tabs */}
			<Tabs value={mainTab} onValueChange={handleMainTabChange} className="w-full">
				<TabsList className="grid w-full grid-cols-2">
					<TabsTrigger value="all-words" className="flex items-center gap-2">
						<BookA className="h-4 w-4" />
						<span>{t("Barcha so'zlar")}</span>
					</TabsTrigger>
					<TabsTrigger value="train" className="flex items-center gap-2">
						<Brain className="h-4 w-4" />
						<span>{t('Mashq qilish')}</span>
					</TabsTrigger>
				</TabsList>

				{/* All words tab */}
				<TabsContent value="all-words" className="mt-5 sm:mt-6">
					<Tabs
						value={groupBy === 'by_theme' ? 'lesson' : 'deck'}
						onValueChange={handleGroupByChange}
						className="w-full"
					>
						<TabsList className="grid w-full max-w-md grid-cols-2">
							<TabsTrigger value="lesson" className="flex items-center gap-2">
								<GraduationCap className="h-4 w-4" />
								<span>{t("Dars bo'yicha")}</span>
							</TabsTrigger>
							<TabsTrigger value="deck" className="flex items-center gap-2">
								<Layers className="h-4 w-4" />
								<span>{t("To'plam bo'yicha")}</span>
							</TabsTrigger>
						</TabsList>

						{/* By Lesson/Theme */}
						<TabsContent value="lesson" className="mt-5 sm:mt-6">
							{groups.length === 0 ? (
								<EmptyState
									icon={<GraduationCap className="h-7 w-7" />}
									title={t("Bu kursda darslar yo'q")}
									hint={t("Darslar hali qo'shilmagan")}
								/>
							) : (
								<div className="space-y-4 sm:space-y-5">
									{groups.map((group) => (
										<GroupSection
											key={group.theme_id || 'unknown'}
											groupBy="by_theme"
											themeId={group.theme_id}
											deckId={null}
											name={group.theme?.name || t('Nomsiz dars')}
											cardCount={group.card_count}
											icon={
												<GraduationCap className="text-primary h-4 w-4 sm:h-5 sm:w-5" />
											}
											studentId={studentData!.student_id}
											courseId={courseId!}
										/>
									))}
								</div>
							)}
						</TabsContent>

						{/* By Deck */}
						<TabsContent value="deck" className="mt-5 sm:mt-6">
							{groups.length === 0 ? (
								<EmptyState
									icon={<Layers className="h-7 w-7" />}
									title={t("Bu kursda to'plamlar yo'q")}
									hint={t("To'plamlar hali qo'shilmagan")}
								/>
							) : (
								<div className="space-y-4 sm:space-y-5">
									{groups.map((group) => (
										<GroupSection
											key={group.deck_id || 'unknown'}
											groupBy="by_deck"
											themeId={null}
											deckId={group.deck_id}
											name={group.deck?.name || t("Nomsiz to'plam")}
											cardCount={group.card_count}
											icon={<Layers className="text-primary h-4 w-4 sm:h-5 sm:w-5" />}
											studentId={studentData!.student_id}
											courseId={courseId!}
										/>
									))}
								</div>
							)}
						</TabsContent>
					</Tabs>
				</TabsContent>

				{/* Train tab */}
				<TabsContent value="train" className="mt-5 sm:mt-6">
					<TrainTab />
				</TabsContent>
			</Tabs>
		</div>
	);
}
