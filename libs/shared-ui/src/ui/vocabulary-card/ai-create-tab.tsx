import type {
	DeckResponseDto,
	LanguageResponseDto,
	GeneratedVocabularyCardDto,
	GenerateVocabularySuggestionsDtoCefrLevel,
} from '@esm-front/shared';
import { useConfirm } from '../confirm-modal/hooks/use-confirm';
import { Button } from '../button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '../card';
import { Checkbox } from '../checkbox';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '../form';
import { Input } from '../input';
import { Progress } from '../progress';
import { Badge } from '../badge';
import { Textarea } from '../textarea';
import {
	useBatchCardSubmit,
	useVocabularyGeneration,
	useVocabularyGenerationJobs,
	useVocabularySuggestions,
	type ConceptSuggestionDto,
} from '@esm-front/shared/hooks';
import type {
	BatchCardFormSchemaType,
	SingleCardSchemaType,
} from '@esm-front/shared/schema';
import { useVocabularyContext } from './vocabulary-context';
import { BatchCardItem } from './batch-card-item';
import { CommonSettingsCard } from './common-settings-card';
import { SuggestionsTable } from './suggestions-table';
import {
	ArrowLeft,
	Bot,
	BookOpen,
	ImageIcon,
	Loader2,
	Save,
	Search,
	Sparkles,
	Volume2,
	Clock,
	History,
	CheckCircle2,
	Trash2,
	AlertCircle,
	RotateCcw,
} from 'lucide-react';
import { useCallback, useState } from 'react';
import type {
	FieldArrayWithId,
	UseFieldArrayAppend,
	UseFieldArrayRemove,
} from 'react-hook-form';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

interface AICreateTabProps {
	languages: LanguageResponseDto[];
	decks: DeckResponseDto[];
	fields: FieldArrayWithId<BatchCardFormSchemaType, 'cards', 'id'>[];
	append: UseFieldArrayAppend<BatchCardFormSchemaType, 'cards'>;
	remove: UseFieldArrayRemove;
}

type FlowStep = 'INPUT' | 'SUGGESTIONS' | 'GENERATING' | 'REVIEW';

const STATUS_MESSAGES: Record<string, string> = {
	QUEUED: 'Navbatda kutilmoqda...',
	VALIDATING_CREDITS: 'Kredit tekshirilmoqda...',
	GENERATING_TEXT: 'Matn yaratilmoqda...',
	GENERATING_AUDIO: 'Ovoz yaratilmoqda...',
	GENERATING_IMAGES: 'Rasmlar yaratilmoqda...',
	COMPLETED: 'Yaratish tugallandi',
	FAILED: 'Xatolik yuz berdi',
};

const EMPTY_CARD: SingleCardSchemaType = {
	source_text: '',
	target_text: '',
	source_pronunciation: '',
	target_pronunciation: '',
	word_type: '',
	source_definition: '',
	target_definition: '',
	examples: [],
	target_synonyms: [],
	source_audio: undefined,
	target_audio: undefined,
	image: undefined,
	is_from_database: false,
};

export function AICreateTab({
	languages,
	decks,
	fields,
	append,
	remove,
}: AICreateTabProps) {
	const { t } = useTranslation();
	const {
		control,
		watch,
		handleSubmit,
		setValue,
		formState: { isValid },
	} = useFormContext<BatchCardFormSchemaType>();
	const { userData, creatorType } = useVocabularyContext();
	const confirm = useConfirm();

	const sourceLanguage = watch('source_language_code');
	const targetLanguage = watch('target_language_code');
	const deckId = watch('deck_id');
	const aiTopic = watch('ai_topic');
	const aiCount = watch('ai_count');
	const aiWithVoice = watch('ai_with_voice');
	const aiWithImage = watch('ai_with_image');
	const aiWithDefinition = watch('ai_with_definition');
	const cefrLevel = watch('cefr_level');

	// Flow state
	const [flowStep, setFlowStep] = useState<FlowStep>('INPUT');
	const [wordInputs, setWordInputs] = useState('');
	// Selection state managed by parent (controlled)
	const [suggestionIndices, setSuggestionIndices] = useState<Set<number>>(
		new Set(),
	);
	// null = user hasn't interacted with checkboxes yet (force review)
	const [selectedSuggestions, setSelectedSuggestions] = useState<
		ConceptSuggestionDto[] | null
	>(null);

	// Fetch list of active and completed jobs for this user
	const {
		activeJobs,
		completedJobs,
		failedJobs,
		refetch: refetchJobs,
		deleteJob,
		isDeletingJob,
	} = useVocabularyGenerationJobs({
		branchId:
			creatorType !== 'ADMINISTRATION' ? userData?.active_branch_id || '' : '',
		userId: userData?.id || '',
		creatorType,
	});

	// Track selected job for highlighting
	const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

	// Suggestions hook
	const {
		suggestions,
		isLoading: isSuggestionsLoading,
		error: suggestionsError,
		fetchSuggestions,
		reset: resetSuggestions,
	} = useVocabularySuggestions();

	// Compute allItems from suggestions for selection helpers
	const allSuggestionItems = suggestions
		? [...suggestions.db_matches, ...suggestions.ai_suggestions]
		: [];

	// Toggle a single suggestion checkbox (skip exists_in_branch)
	const handleSuggestionToggle = useCallback(
		(index: number) => {
			if (allSuggestionItems[index]?.exists_in_branch) return;
			const next = new Set(suggestionIndices);
			if (next.has(index)) {
				next.delete(index);
			} else {
				next.add(index);
			}
			setSuggestionIndices(next);
			setSelectedSuggestions(allSuggestionItems.filter((_, i) => next.has(i)));
		},
		[allSuggestionItems, suggestionIndices],
	);

	// Select/deselect all suggestion checkboxes (skip exists_in_branch)
	const handleSuggestionSelectAll = useCallback(() => {
		const selectableItems = allSuggestionItems.filter(
			(item) => !item.exists_in_branch,
		);
		const selectableIndices = allSuggestionItems
			.map((item, i) => (!item.exists_in_branch ? i : -1))
			.filter((i) => i !== -1);
		const allSelected = suggestionIndices.size === selectableItems.length;
		if (allSelected) {
			setSuggestionIndices(new Set());
			setSelectedSuggestions([]);
		} else {
			setSuggestionIndices(new Set(selectableIndices));
			setSelectedSuggestions([...selectableItems]);
		}
	}, [allSuggestionItems, suggestionIndices.size]);

	const convertGeneratedCardToFormCard = useCallback(
		(card: any): SingleCardSchemaType => {
			const parsePairedExamples = (
				examples: any[],
			): { source_sentence: string; target_sentence: string }[] => {
				if (!examples || !Array.isArray(examples)) return [];
				return examples.map((ex) => ({
					source_sentence: ex.source_sentence || '',
					target_sentence: ex.target_sentence || '',
				}));
			};

			const parseFile = (fileObj: any): any => {
				if (fileObj && typeof fileObj === 'object' && 'id' in fileObj) {
					return fileObj;
				}
				if (typeof fileObj === 'string') {
					return fileObj;
				}
				return undefined;
			};

			return {
				source_text: card.source_text,
				target_text: card.target_text,
				source_pronunciation: card.source_pronunciation || '',
				target_pronunciation: card.target_pronunciation || '',
				word_type: card.word_type || '',
				source_definition: card.source_definition || '',
				target_definition: card.target_definition || '',
				examples: parsePairedExamples(card.examples),
				target_synonyms: Array.isArray(card.target_synonyms)
					? card.target_synonyms
					: [],
				source_audio: parseFile(card.source_audio),
				target_audio: parseFile(card.target_audio),
				image: parseFile(card.image),
				// Preserve metadata from selective generation
				is_from_database: card.is_from_database || false,
				match_type: card.match_type,
				concept_id: card.concept_id,
				source_lexeme_id: card.source_lexeme_id,
				target_lexeme_id: card.target_lexeme_id,
				tags: card.tags,
				vocabulary_card_id: card.vocabulary_card_id,
			};
		},
		[],
	);

	const handleCardGenerated = useCallback(
		(card: GeneratedVocabularyCardDto, index: number) => {
			const formCard = convertGeneratedCardToFormCard(card);

			if (index === 0 && fields.length === 1 && !fields[0]?.source_text) {
				remove(0);
			}
			append(formCard, { shouldFocus: false });
		},
		[append, remove, fields, convertGeneratedCardToFormCard],
	);

	const handleJobLoaded = useCallback(
		(job: {
			sourceLanguageCode: string;
			targetLanguageCode: string;
			topic: string;
			cefrLevel?: string;
			deckId?: string;
		}) => {
			setValue('source_language_code', job.sourceLanguageCode);
			setValue('target_language_code', job.targetLanguageCode);
			setValue('ai_topic', job.topic);
			if (job.cefrLevel) {
				setValue('cefr_level', job.cefrLevel as any);
			}
			if (job.deckId) {
				setValue('deck_id', job.deckId);
			}
		},
		[setValue],
	);

	const handleCompleted = useCallback(
		async (completedCards: GeneratedVocabularyCardDto[]) => {
			setFlowStep('REVIEW');

			if (completedCards?.length > 0) {
				for (let i = 0; i < completedCards.length; i++) {
					const card = completedCards[i];
					const formCard = convertGeneratedCardToFormCard(card);
					if (formCard.source_audio)
						setValue(`cards.${i}.source_audio`, formCard.source_audio);
					if (formCard.target_audio)
						setValue(`cards.${i}.target_audio`, formCard.target_audio);
					if (formCard.image) setValue(`cards.${i}.image`, formCard.image);
					if (formCard.source_definition)
						setValue(`cards.${i}.source_definition`, formCard.source_definition);
					if (formCard.target_definition)
						setValue(`cards.${i}.target_definition`, formCard.target_definition);
				}
			}
		},
		[setValue, convertGeneratedCardToFormCard],
	);

	const {
		jobId,
		status,
		progress,
		cards: generatedCards,
		errorMessage,
		isGenerating,
		isLoadingJob,
		isCompleted,
		canSave,
		startSelectiveGeneration,
		resetGeneration,
		loadJob,
		isStarting,
	} = useVocabularyGeneration({
		// Admin jobs are stored under the platform admin branch (backend
		// fallback when branch_id is empty) — keep load/recovery consistent
		// with the start path, which omits branch for ADMINISTRATION.
		branchId:
			creatorType !== 'ADMINISTRATION' ? userData?.active_branch_id || '' : '',
		userId: userData?.id || '',
		onCardGenerated: handleCardGenerated,
		onCompleted: handleCompleted,
		onJobLoaded: handleJobLoaded,
	});

	// Initialize submit handler with job deletion callback
	const { onSubmit: submitCards, isPending: isSaving } = useBatchCardSubmit({
		jobId,
		onJobDelete: (id) => deleteJob(id),
	});

	const isSettingsComplete = sourceLanguage && targetLanguage && deckId;
	const hasWordInputs = wordInputs.trim().length > 0;
	const canSearch =
		isSettingsComplete && (aiTopic || hasWordInputs) && !isSuggestionsLoading;
	const isPending =
		isGenerating ||
		isSaving ||
		isStarting ||
		isLoadingJob ||
		isSuggestionsLoading;

	// Clear cards helper
	const clearCards = useCallback(() => {
		const indicesToRemove = fields.map((_, index) => index);
		if (indicesToRemove.length > 0) {
			remove(indicesToRemove);
		}
		append(EMPTY_CARD);
	}, [fields, remove, append]);

	const handleLoadJob = useCallback(
		async (job: {
			job_id: string;
			source_language_code: string;
			target_language_code: string;
			topic: string;
		}) => {
			setSelectedJobId(job.job_id);
			clearCards();
			setFlowStep('REVIEW');
			await loadJob(job.job_id);
			refetchJobs();
		},
		[loadJob, clearCards, refetchJobs],
	);

	// Step 1: Search & suggest
	const handleSearchSuggestions = async () => {
		if (
			!canSearch ||
			(creatorType !== 'ADMINISTRATION' &&
				(!userData?.active_org_id || !userData?.active_branch_id))
		) {
			return;
		}

		const filteredWords = wordInputs
			.split('\n')
			.map((w) => w.trim())
			.filter((w) => w.length > 0);

		// Save words to form as array
		setValue('ai_words', filteredWords);

		const result = await fetchSuggestions({
			...(creatorType !== 'ADMINISTRATION' && {
				organization_id: userData.active_org_id,
			}),
			...(creatorType !== 'ADMINISTRATION' && {
				branch_id: userData.active_branch_id,
			}),
			creator_type: creatorType,
			topic: aiTopic || undefined,
			specific_words: filteredWords.length > 0 ? filteredWords : undefined,
			count: Number(aiCount) || 10,
			source_language_code: sourceLanguage as any,
			target_language_code: targetLanguage as any,
			cefr_level: (cefrLevel || undefined) as
				| GenerateVocabularySuggestionsDtoCefrLevel
				| undefined,
			user_id: userData.id,
		});

		// Initialize non-existing items as checked, skip exists_in_branch
		if (result) {
			const allItems = [
				...(result.db_matches || []),
				...(result.ai_suggestions || []),
			];
			const selectableIndices = allItems
				.map((item, i) => (!item.exists_in_branch ? i : -1))
				.filter((i) => i !== -1);
			setSuggestionIndices(new Set(selectableIndices));
			setSelectedSuggestions(allItems.filter((item) => !item.exists_in_branch));
		}

		setFlowStep('SUGGESTIONS');
	};

	// Step 2: Generate selected words
	const handleGenerateSelected = async () => {
		if (
			!selectedSuggestions ||
			selectedSuggestions.length === 0 ||
			(creatorType !== 'ADMINISTRATION' &&
				(!userData?.active_org_id || !userData?.active_branch_id))
		) {
			return;
		}

		setSelectedJobId(null);
		clearCards();
		setFlowStep('GENERATING');

		await startSelectiveGeneration({
			...(creatorType !== 'ADMINISTRATION' && {
				organization_id: userData.active_org_id,
			}),
			...(creatorType !== 'ADMINISTRATION' && {
				branch_id: userData.active_branch_id,
			}),
			creator_type: creatorType,
			topic: aiTopic || undefined,
			deck_id: deckId || undefined,
			source_language_code: sourceLanguage as any,
			target_language_code: targetLanguage as any,
			cefr_level: cefrLevel || undefined,
			with_voice: aiWithVoice || false,
			with_image: aiWithImage || false,
			with_definition: aiWithDefinition || false,
			selected_words: selectedSuggestions.map((s) => ({
				source_text: s.source_text,
				target_text: s.target_text || '',
				word_type: s.word_type,
				tags: s.tags,
				match_type: s.match_type as any,
				concept_id: s.concept_id,
				source_lexeme_id: s.source_lexeme_id,
				target_lexeme_id: s.target_lexeme_id,
				image_id: s.image_id,
				vocabulary_card_id: s.vocabulary_card_id,
			})),
			user_id: userData.id,
		});
	};

	const handleDeleteJob = useCallback(
		(jobId: string, event: React.MouseEvent) => {
			event.stopPropagation();
			confirm({
				isPending: isDeletingJob,
				title: t("Ishni o'chirish"),
				actionButton: t("O'chirish"),
				cancelButton: t('Bekor qilish'),
				body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			})
				.then(() => {
					deleteJob(jobId);
					if (selectedJobId === jobId) {
						setSelectedJobId(null);
					}
				})
				.catch(() => {});
		},
		[confirm, deleteJob, isDeletingJob, selectedJobId, t],
	);

	const handleReset = () => {
		resetGeneration();
		resetSuggestions();
		clearCards();
		setFlowStep('INPUT');
		setWordInputs('');
		setSuggestionIndices(new Set());
		setSelectedSuggestions(null);
	};

	const handleBackToInput = () => {
		resetSuggestions();
		setFlowStep('INPUT');
		setSuggestionIndices(new Set());
		setSelectedSuggestions(null);
	};

	const hasGeneratedCards =
		generatedCards.length > 0 || (fields.length > 0 && fields[0]?.source_text);

	return (
		<form onSubmit={handleSubmit(submitCards)} className="flex h-full flex-col">
			<div className="flex-1 space-y-6 overflow-y-auto pb-4">
				<CommonSettingsCard languages={languages} decks={decks} />

				{/* Active Jobs Section */}
				{activeJobs.length > 0 && flowStep === 'INPUT' && (
					<Card>
						<CardHeader className="pb-3">
							<CardTitle className="flex items-center gap-2 text-base">
								<Clock className="h-4 w-4" />
								{t('Faol jarayonlar')}
								<Badge variant="secondary" className="ml-auto">
									{activeJobs.length}
								</Badge>
							</CardTitle>
							<CardDescription>
								{t("Davom etayotgan kartochka yaratish jarayonlarini ko'ring")}
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-2">
							{activeJobs.map((job) => (
								<div
									key={job.job_id}
									className={`flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 cursor-pointer transition-colors ${
										selectedJobId === job.job_id
											? 'border-primary bg-primary/5 ring-2 ring-primary/20'
											: ''
									}`}
									onClick={() => handleLoadJob(job)}
								>
									<div className="flex-1 min-w-0">
										<div className="flex items-center gap-2">
											<span className="font-medium truncate">{job.topic}</span>
											<Badge variant="outline" className="text-xs">
												{job.source_language_code} → {job.target_language_code}
											</Badge>
										</div>
										<div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
											<span>{t(STATUS_MESSAGES[job.status] || job.status)}</span>
											<span>•</span>
											<span>
												{job.cards_count}/{job.count} {t('ta kartochka')}
											</span>
										</div>
									</div>
									<div className="flex items-center gap-3 ml-4">
										<div className="w-20">
											<Progress value={job.progress} className="h-2" />
										</div>
										<span className="text-sm text-muted-foreground w-10 text-right">
											{job.progress}%
										</span>
										<Button
											variant="ghost"
											size="icon"
											className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
											onClick={(e) => handleDeleteJob(job.job_id, e)}
											disabled={isDeletingJob}
										>
											<Trash2 className="h-4 w-4" />
										</Button>
									</div>
								</div>
							))}
						</CardContent>
					</Card>
				)}

				{/* Failed Jobs Section */}
				{failedJobs.length > 0 && flowStep === 'INPUT' && (
					<Card className="border-destructive/50">
						<CardHeader className="pb-3">
							<CardTitle className="flex items-center gap-2 text-base text-destructive">
								<AlertCircle className="h-4 w-4" />
								{t('Xatolik yuz bergan jarayonlar')}
								<Badge variant="destructive" className="ml-auto">
									{failedJobs.length}
								</Badge>
							</CardTitle>
							<CardDescription>
								{t("Qaytadan urinib ko'ring yoki o'chirib tashlang")}
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-2">
							{failedJobs.map((job) => (
								<div
									key={job.job_id}
									className="flex items-center justify-between rounded-lg border border-destructive/30 p-3 bg-destructive/5"
								>
									<div className="flex-1 min-w-0">
										<div className="flex items-center gap-2">
											<AlertCircle className="h-4 w-4 text-destructive flex-shrink-0" />
											<span className="font-medium truncate">{job.topic}</span>
											<Badge variant="outline" className="text-xs">
												{job.source_language_code} → {job.target_language_code}
											</Badge>
										</div>
										<div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
											<span className="text-destructive">
												{(job as unknown as Record<string, unknown>).error_message
													? String((job as unknown as Record<string, unknown>).error_message)
													: t('Xatolik yuz berdi')}
											</span>
											<span>•</span>
											<span>
												{job.count} {t('ta kartochka')}
											</span>
										</div>
									</div>
									<div className="flex items-center gap-2 ml-4">
										<Button
											variant="outline"
											size="sm"
											className="gap-1"
											onClick={() => handleLoadJob(job)}
										>
											<RotateCcw className="h-3 w-3" />
											{t('Qayta urinish')}
										</Button>
										<Button
											variant="ghost"
											size="icon"
											className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
											onClick={(e) => handleDeleteJob(job.job_id, e)}
											disabled={isDeletingJob}
										>
											<Trash2 className="h-4 w-4" />
										</Button>
									</div>
								</div>
							))}
						</CardContent>
					</Card>
				)}

				{/* Completed Jobs Section */}
				{completedJobs.length > 0 && flowStep === 'INPUT' && (
					<Card>
						<CardHeader className="pb-3">
							<CardTitle className="flex items-center gap-2 text-base">
								<History className="h-4 w-4" />
								{t('Yaratilgan kartochkalar tarixi')}
								<Badge variant="secondary" className="ml-auto">
									{completedJobs.length}
								</Badge>
							</CardTitle>
							<CardDescription>
								{t('Oldin yaratilgan kartochkalarni tanlang va formaga yuklang')}
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-2">
							{completedJobs.map((job) => (
								<div
									key={job.job_id}
									className={`flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 cursor-pointer transition-colors ${
										selectedJobId === job.job_id
											? 'border-primary bg-primary/5 ring-2 ring-primary/20'
											: ''
									}`}
									onClick={() => handleLoadJob(job)}
								>
									<div className="flex-1 min-w-0">
										<div className="flex items-center gap-2">
											<CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
											<span className="font-medium truncate">{job.topic}</span>
											<Badge variant="outline" className="text-xs">
												{job.source_language_code} → {job.target_language_code}
											</Badge>
										</div>
										<div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
											<span>
												{job.cards_count} {t('ta kartochka')}
											</span>
											<span>•</span>
											<span>{new Date(job.created_at).toLocaleDateString()}</span>
										</div>
									</div>
									<Button
										variant="ghost"
										size="icon"
										className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
										onClick={(e) => handleDeleteJob(job.job_id, e)}
										disabled={isDeletingJob}
									>
										<Trash2 className="h-4 w-4" />
									</Button>
								</div>
							))}
						</CardContent>
					</Card>
				)}

				{/* STEP 1: INPUT */}
				{flowStep === 'INPUT' && (
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Bot className="h-5 w-5" />
								{t('AI yordamida kartochkalar yaratish')}
							</CardTitle>
							<CardDescription>
								{t(
									"Mavzu yoki so'zlar ro'yxatini kiriting, avval bazadan qidiriladi, keyin AI taklif qiladi",
								)}
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="grid gap-4 md:grid-cols-2">
								<FormField
									control={control}
									name="ai_topic"
									render={({ field }) => (
										<FormItem>
											<FormLabel>
												{t('Mavzu')} <span className="text-destructive">*</span>
											</FormLabel>
											<FormControl>
												<Input
													{...field}
													placeholder={t('Masalan: Sayohat, Ovqatlanish, Kasb-hunarlar')}
													disabled={isPending}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>

								<FormField
									control={control}
									name="ai_count"
									render={({ field }) => (
										<FormItem>
											<FormLabel>{t("So'zlar soni")}</FormLabel>
											<FormControl>
												<Input
													{...field}
													type="number"
													min={1}
													max={20}
													placeholder="10"
													disabled={isPending}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>

							{/* Word list textarea */}
							<div className="space-y-2">
								<FormLabel>{t("So'zlar ro'yxati (ixtiyoriy)")}</FormLabel>
								<Textarea
									value={wordInputs}
									onChange={(e) => setWordInputs(e.target.value)}
									placeholder={t("Har bir so'zni alohida qatorga yozing")}
									disabled={isPending}
									rows={4}
								/>
							</div>

							{suggestionsError && (
								<div className="rounded-lg border border-destructive bg-destructive/10 p-4 text-sm text-destructive">
									{suggestionsError}
								</div>
							)}
						</CardContent>
					</Card>
				)}

				{/* STEP 2: SUGGESTIONS */}
				{flowStep === 'SUGGESTIONS' && suggestions && (
					<>
						<SuggestionsTable
							dbMatches={suggestions.db_matches}
							aiSuggestions={suggestions.ai_suggestions}
							selectedIndices={suggestionIndices}
							onToggle={handleSuggestionToggle}
							onSelectAll={handleSuggestionSelectAll}
							disabled={isPending}
						/>

						{/* Voice/Image options */}
						<Card>
							<CardContent className="pt-6">
								<div className="flex gap-6">
									<FormField
										control={control}
										name="ai_with_voice"
										render={({ field }) => (
											<FormItem className="flex items-center gap-2 space-y-0">
												<FormControl>
													<Checkbox
														checked={field.value}
														onCheckedChange={field.onChange}
														disabled={isPending}
													/>
												</FormControl>
												<FormLabel className="flex cursor-pointer items-center gap-1.5 font-normal">
													<Volume2 className="h-4 w-4" />
													{t('Ovozli')}
												</FormLabel>
											</FormItem>
										)}
									/>

									<FormField
										control={control}
										name="ai_with_image"
										render={({ field }) => (
											<FormItem className="flex items-center gap-2 space-y-0">
												<FormControl>
													<Checkbox
														checked={field.value}
														onCheckedChange={field.onChange}
														disabled={isPending}
													/>
												</FormControl>
												<FormLabel className="flex cursor-pointer items-center gap-1.5 font-normal">
													<ImageIcon className="h-4 w-4" />
													{t('Rasmli')}
												</FormLabel>
											</FormItem>
										)}
									/>

									<FormField
										control={control}
										name="ai_with_definition"
										render={({ field }) => (
											<FormItem className="flex items-center gap-2 space-y-0">
												<FormControl>
													<Checkbox
														checked={field.value}
														onCheckedChange={field.onChange}
														disabled={isPending}
													/>
												</FormControl>
												<FormLabel className="flex cursor-pointer items-center gap-1.5 font-normal">
													<BookOpen className="h-4 w-4" />
													{t("Ta'rifli")}
												</FormLabel>
											</FormItem>
										)}
									/>
								</div>
							</CardContent>
						</Card>
					</>
				)}

				{/* STEP 3: GENERATING */}
				{flowStep === 'GENERATING' && (
					<Card>
						<CardContent className="pt-6">
							<div className="space-y-2 rounded-lg border bg-muted/50 p-4">
								<div className="flex items-center justify-between text-sm">
									<span className="flex items-center gap-2">
										<Loader2 className="h-4 w-4 animate-spin" />
										{t(STATUS_MESSAGES[status || 'QUEUED'] || 'Jarayonda...')}
									</span>
									<span className="text-muted-foreground">{progress}%</span>
								</div>
								<Progress value={progress} className="h-2" />
								{generatedCards.length > 0 && (
									<p className="text-sm text-muted-foreground">
										{t('{{count}} ta kartochka yaratildi', {
											count: generatedCards.length,
										})}
									</p>
								)}
							</div>

							{errorMessage && (
								<div className="mt-4 rounded-lg border border-destructive bg-destructive/10 p-4 text-sm text-destructive">
									{errorMessage}
								</div>
							)}
						</CardContent>
					</Card>
				)}

				{/* STEP 4: REVIEW */}
				{(flowStep === 'REVIEW' ||
					(flowStep === 'GENERATING' && hasGeneratedCards)) &&
					hasGeneratedCards && (
						<div className="space-y-4">
							<div className="flex items-center justify-between">
								<h2 className="text-lg font-medium">
									{t('Kartochkalar')} ({fields.filter((f) => f.source_text).length})
								</h2>
								{(isCompleted || flowStep === 'REVIEW') && (
									<Button
										type="button"
										variant="outline"
										size="sm"
										onClick={handleReset}
									>
										{t('Tozalash')}
									</Button>
								)}
							</div>

							<div className="grid gap-4">
								{fields.map(
									(field, index) =>
										field.source_text && (
											<BatchCardItem
												key={field.id}
												index={index}
												onRemove={() => remove(index)}
												canRemove={fields.filter((f) => f.source_text).length > 1}
												readOnly={field.is_from_database && field.match_type === 'FULL'}
											/>
										),
								)}
							</div>
						</div>
					)}
			</div>

			{/* FOOTER ACTIONS */}
			<div className="flex-shrink-0 border-t bg-background py-4 px-4">
				<div className="flex justify-end gap-4">
					{/* INPUT step: Search & Suggest button */}
					{flowStep === 'INPUT' && (
						<Button
							type="button"
							onClick={handleSearchSuggestions}
							disabled={!canSearch || isPending}
						>
							{isSuggestionsLoading ? (
								<>
									<Loader2 className="mr-2 h-4 w-4 animate-spin" />
									{t('Qidirilmoqda...')}
								</>
							) : (
								<>
									<Search className="mr-2 h-4 w-4" />
									{t('Qidirish va taklif qilish')}
								</>
							)}
						</Button>
					)}

					{/* SUGGESTIONS step: Back + Generate Selected */}
					{flowStep === 'SUGGESTIONS' && (
						<>
							<Button type="button" variant="outline" onClick={handleBackToInput}>
								<ArrowLeft className="mr-2 h-4 w-4" />
								{t('Orqaga')}
							</Button>
							<Button
								type="button"
								onClick={handleGenerateSelected}
								disabled={
									!selectedSuggestions || selectedSuggestions.length === 0 || isPending
								}
							>
								{isStarting ? (
									<>
										<Loader2 className="mr-2 h-4 w-4 animate-spin" />
										{t('Boshlanmoqda...')}
									</>
								) : (
									<>
										<Sparkles className="mr-2 h-4 w-4" />
										{selectedSuggestions
											? `${t('Tanlanganlani yuborish')} (${selectedSuggestions.length})`
											: t("Tekshiring va so'zlarni tanlang")}
									</>
								)}
							</Button>
						</>
					)}

					{/* GENERATING step: Cancel */}
					{flowStep === 'GENERATING' && isGenerating && (
						<Button type="button" variant="outline" onClick={handleReset}>
							{t('Bekor qilish')}
						</Button>
					)}

					{/* REVIEW step: Save */}
					{(flowStep === 'REVIEW' || canSave) && canSave && (
						<Button type="submit" disabled={!isValid || isSaving} loading={isSaving}>
							<Save className="mr-2 h-4 w-4" />
							{t('Barchasini saqlash')} ({fields.filter((f) => f.source_text).length})
						</Button>
					)}
				</div>
			</div>
		</form>
	);
}
