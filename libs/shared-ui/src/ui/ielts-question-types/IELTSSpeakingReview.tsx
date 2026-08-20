import type {
	StudentAnswerWithQuestionDto,
	StudentHomeworkWithFullHomeworkDto,
	TestSectionEntity,
} from '@esm-front/shared';
import {
	AlertCircle,
	BookOpen,
	CheckCircle,
	ChevronLeft,
	ChevronRight,
	FileText,
	Lightbulb,
	Mic,
	Save,
	Star,
} from 'lucide-react';
import { useState, useMemo, useCallback, useEffect } from 'react';
import DOMPurify from 'dompurify';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import { AudioPlayer } from '../audio-player';
import { Badge } from '../badge';
import { Button } from '../button';
import { Card } from '../card';
import { Input } from '../input';
import { Label } from '../label';
import {
	ResizableHandle,
	ResizablePanel,
	ResizablePanelGroup,
} from '../resizable-panels';
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from '../sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../tabs';
import { Textarea } from '../textarea';

// Type for section scores stored in the database
interface SectionScoreData {
	score: number;
	feedback?: string;
}

// IELTS Speaking criteria types
type SpeakingCriterionKey =
	| 'fluency_coherence'
	| 'lexical_resource'
	| 'grammatical_range'
	| 'pronunciation';

interface CriterionScore {
	score: number | '';
	feedback: string;
}

interface SpeakingCriteriaScores {
	fluency_coherence: CriterionScore;
	lexical_resource: CriterionScore;
	grammatical_range: CriterionScore;
	pronunciation: CriterionScore;
}

// Labels for the criteria
const SPEAKING_CRITERIA_LABELS: Record<SpeakingCriterionKey, string> = {
	fluency_coherence: 'Fluency & Coherence',
	lexical_resource: 'Lexical Resource',
	grammatical_range: 'Grammatical Range & Accuracy',
	pronunciation: 'Pronunciation',
};

const DEFAULT_CRITERIA_SCORES: SpeakingCriteriaScores = {
	fluency_coherence: { score: '', feedback: '' },
	lexical_resource: { score: '', feedback: '' },
	grammatical_range: { score: '', feedback: '' },
	pronunciation: { score: '', feedback: '' },
};

interface TestConfig {
	speakingTips?: {
		usefulVocabulary?: string;
		tips?: string;
		commonMistakes?: string;
	};
}

interface QuestionConfig {
	sampleAnswer?: string;
	prepTime?: number;
	speakingTime?: number;
}

export interface IELTSSpeakingReviewProps {
	sections: TestSectionEntity[];
	studentAnswersMap: Map<string, StudentAnswerWithQuestionDto>;
	studentHomework?: StudentHomeworkWithFullHomeworkDto;
	/** Test config containing speaking tips */
	testConfig?: TestConfig;
	/** Teacher mode enables scoring and feedback input */
	isTeacherMode?: boolean;
	/** Callback for score submission (teacher mode only) */
	onScoreSubmit?: (
		score: number,
		feedback: string,
		sectionScores?: Record<string, SectionScoreData>,
		skillScores?: Record<
			string,
			number | Record<string, { score: number; feedback?: string }>
		>,
	) => Promise<void>;
	/** Whether submission is in progress */
	isSubmitting?: boolean;
}

export function IELTSSpeakingReview({
	sections,
	studentAnswersMap,
	studentHomework,
	testConfig,
	isTeacherMode = false,
	onScoreSubmit,
	isSubmitting = false,
}: IELTSSpeakingReviewProps) {
	const { t } = useTranslation();

	const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
	const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
	const [isTipsDrawerOpen, setIsTipsDrawerOpen] = useState(false);

	// Initialize criteria scores from existing data
	const computeInitialCriteriaScores =
		useCallback((): SpeakingCriteriaScores => {
			const skillScores = studentHomework?.skill_scores as
				| Record<
						string,
						number | Record<string, { score: number; feedback?: string }>
				  >
				| undefined;

			const existingCriteria = skillScores?.SPEAKING_CRITERIA as
				| Record<string, { score: number; feedback?: string }>
				| undefined;

			if (existingCriteria) {
				return {
					fluency_coherence: {
						score: existingCriteria.fluency_coherence?.score ?? '',
						feedback: existingCriteria.fluency_coherence?.feedback ?? '',
					},
					lexical_resource: {
						score: existingCriteria.lexical_resource?.score ?? '',
						feedback: existingCriteria.lexical_resource?.feedback ?? '',
					},
					grammatical_range: {
						score: existingCriteria.grammatical_range?.score ?? '',
						feedback: existingCriteria.grammatical_range?.feedback ?? '',
					},
					pronunciation: {
						score: existingCriteria.pronunciation?.score ?? '',
						feedback: existingCriteria.pronunciation?.feedback ?? '',
					},
				};
			}

			return { ...DEFAULT_CRITERIA_SCORES };
		}, [studentHomework?.skill_scores]);

	const [criteriaScores, setCriteriaScores] = useState<SpeakingCriteriaScores>(
		computeInitialCriteriaScores,
	);

	// Re-initialize state when studentHomework data changes
	useEffect(() => {
		setCriteriaScores(computeInitialCriteriaScores());
	}, [computeInitialCriteriaScores]);

	// Calculate overall band score (average of 4 criteria, rounded to nearest 0.5)
	const overallBandScore = useMemo(() => {
		const scores = [
			criteriaScores.fluency_coherence.score,
			criteriaScores.lexical_resource.score,
			criteriaScores.grammatical_range.score,
			criteriaScores.pronunciation.score,
		].filter((s): s is number => s !== '');

		if (scores.length === 0) return '';

		const average = scores.reduce((a, b) => a + b, 0) / scores.length;
		// Round to nearest 0.5
		return Math.round(average * 2) / 2;
	}, [criteriaScores]);

	// Check if all criteria have scores
	const allCriteriaScored = useMemo(() => {
		return (
			criteriaScores.fluency_coherence.score !== '' &&
			criteriaScores.lexical_resource.score !== '' &&
			criteriaScores.grammatical_range.score !== '' &&
			criteriaScores.pronunciation.score !== ''
		);
	}, [criteriaScores]);

	// Get teacher's overall Speaking band score (for student view)
	const teacherOverallScore = useMemo(() => {
		const skillScores = studentHomework?.skill_scores as
			| Record<string, number | Record<string, unknown>>
			| undefined;
		return skillScores?.SPEAKING as number | undefined;
	}, [studentHomework?.skill_scores]);

	// Check if there's any teacher feedback to show (for student view)
	const hasTeacherFeedback = useMemo(() => {
		if (teacherOverallScore !== undefined) return true;
		return Object.values(criteriaScores).some(
			(c) => c.score !== '' || c.feedback,
		);
	}, [teacherOverallScore, criteriaScores]);

	const currentSection = sections[currentSectionIndex];
	const currentPartNumber = currentSection?.part_number || 1;
	const speakingTips = testConfig?.speakingTips;

	// Get all questions in current section
	const currentSectionQuestions = useMemo(() => {
		return (
			currentSection?.question_groups?.flatMap((group) => group.questions || []) ||
			[]
		);
	}, [currentSection]);

	const currentQuestion = currentSectionQuestions[currentQuestionIndex];
	const currentAnswer = currentQuestion
		? studentAnswersMap.get(currentQuestion.id)
		: null;

	// Get audio file ID from answer
	const audioFileId = currentAnswer?.answer_file_id || null;

	// Get answer data with recording duration
	const answerData = currentAnswer?.answer_data as
		| { recording_duration?: number }
		| undefined;

	// Get question-level sample answer
	const questionConfig = currentQuestion?.question_config as
		| QuestionConfig
		| undefined;

	// Get all questions flattened
	const allQuestions = useMemo(() => {
		return sections.flatMap(
			(section) =>
				section.question_groups?.flatMap((group) => group.questions || []) || [],
		);
	}, [sections]);

	const totalQuestions = allQuestions.length;

	// Get global question number
	const getGlobalQuestionNumber = () => {
		let count = 0;
		for (let i = 0; i < currentSectionIndex; i++) {
			count +=
				sections[i]?.question_groups?.flatMap((g) => g.questions || []).length || 0;
		}
		return count + currentQuestionIndex + 1;
	};

	// Get part label based on part number
	const getPartLabel = (partNumber: number) => {
		switch (partNumber) {
			case 1:
				return t('Interview');
			case 2:
				return t('Long Turn (Cue Card)');
			case 3:
				return t('Discussion');
			default:
				return `Part ${partNumber}`;
		}
	};

	// Navigate to next question
	const goToNextQuestion = () => {
		if (currentQuestionIndex < currentSectionQuestions.length - 1) {
			setCurrentQuestionIndex(currentQuestionIndex + 1);
		} else if (currentSectionIndex < sections.length - 1) {
			setCurrentSectionIndex(currentSectionIndex + 1);
			setCurrentQuestionIndex(0);
		}
	};

	// Navigate to previous question
	const goToPreviousQuestion = () => {
		if (currentQuestionIndex > 0) {
			setCurrentQuestionIndex(currentQuestionIndex - 1);
		} else if (currentSectionIndex > 0) {
			const prevSectionIdx = currentSectionIndex - 1;
			const prevSectionQuestions =
				sections[prevSectionIdx]?.question_groups?.flatMap(
					(g) => g.questions || [],
				) || [];
			setCurrentSectionIndex(prevSectionIdx);
			setCurrentQuestionIndex(Math.max(0, prevSectionQuestions.length - 1));
		}
	};

	const isFirstQuestion =
		currentSectionIndex === 0 && currentQuestionIndex === 0;
	const isLastQuestion =
		currentSectionIndex === sections.length - 1 &&
		currentQuestionIndex === currentSectionQuestions.length - 1;

	// Handle criterion score change
	const handleCriterionScoreChange = (
		criterion: SpeakingCriterionKey,
		value: string,
	) => {
		const numValue = value === '' ? '' : Math.min(9, Math.max(0, Number(value)));
		setCriteriaScores((prev) => ({
			...prev,
			[criterion]: {
				...prev[criterion],
				score: numValue,
			},
		}));
	};

	// Handle criterion feedback change
	const handleCriterionFeedbackChange = (
		criterion: SpeakingCriterionKey,
		value: string,
	) => {
		setCriteriaScores((prev) => ({
			...prev,
			[criterion]: {
				...prev[criterion],
				feedback: value,
			},
		}));
	};

	// Build skill_scores for submission with criteria
	const handleSubmit = async () => {
		if (!allCriteriaScored || !onScoreSubmit) return;

		const score = overallBandScore as number;

		// Combine all feedback for general feedback
		const allFeedback = Object.entries(criteriaScores)
			.filter(([_, data]) => data.feedback)
			.map(
				([key, data]) =>
					`**${SPEAKING_CRITERIA_LABELS[key as SpeakingCriterionKey]}:** ${data.feedback}`,
			)
			.join('\n\n');

		// Build skill_scores with criteria details
		const skillScores: Record<
			string,
			number | Record<string, { score: number; feedback?: string }>
		> = {
			SPEAKING: score,
			SPEAKING_CRITERIA: {
				fluency_coherence: {
					score: criteriaScores.fluency_coherence.score as number,
					feedback: criteriaScores.fluency_coherence.feedback || undefined,
				},
				lexical_resource: {
					score: criteriaScores.lexical_resource.score as number,
					feedback: criteriaScores.lexical_resource.feedback || undefined,
				},
				grammatical_range: {
					score: criteriaScores.grammatical_range.score as number,
					feedback: criteriaScores.grammatical_range.feedback || undefined,
				},
				pronunciation: {
					score: criteriaScores.pronunciation.score as number,
					feedback: criteriaScores.pronunciation.feedback || undefined,
				},
			},
		};

		await onScoreSubmit(
			score,
			allFeedback,
			undefined, // No section_scores for speaking
			skillScores,
		);
	};

	if (!sections || sections.length === 0) {
		return (
			<Card className="p-8">
				<div className="text-center text-muted-foreground">
					{t('No speaking sections available')}
				</div>
			</Card>
		);
	}

	return (
		<div className="flex flex-col h-[calc(100vh-200px)]">
			{/* Header - Only shown in student mode */}
			{!isTeacherMode && (
				<div className="flex items-center justify-between border-b bg-muted/30 px-6 py-3 flex-shrink-0">
					<div className="flex items-center gap-4">
						<Badge
							variant="outline"
							className="bg-orange-50 text-orange-700 border-orange-200"
						>
							IELTS Speaking {t('Review')}
						</Badge>
					</div>

					{/* Student mode: Show existing overall band score */}
					{overallBandScore !== '' && (
						<Badge variant="default" className="text-base px-3 py-1 bg-orange-600">
							{t('Band Score')}: {overallBandScore}
						</Badge>
					)}
				</div>
			)}

			{/* Main content */}
			<div className="flex-1 overflow-hidden flex">
				{/* Left sidebar - Part navigation */}
				<div className="w-64 border-r bg-gray-50 flex flex-col flex-shrink-0">
					<div className="px-4 py-4 border-b bg-white flex items-center min-h-[56px]">
						<h3 className="font-semibold text-gray-900">{t('Parts')}</h3>
					</div>
					<div className="flex-1 overflow-auto p-2">
						{sections.map((section, sectionIdx) => {
							const sectionQuestions =
								section.question_groups?.flatMap((g) => g.questions || []) || [];
							const answeredCount = sectionQuestions.filter((q) => {
								const answer = studentAnswersMap.get(q.id);
								return !!(answer?.answer_file_id || answer?.answer_file_url);
							}).length;

							return (
								<div key={section.id} className="mb-2">
									<button
										type="button"
										onClick={() => {
											setCurrentSectionIndex(sectionIdx);
											setCurrentQuestionIndex(0);
										}}
										className={cn(
											'w-full text-left px-3 py-2 rounded-lg transition-colors',
											currentSectionIndex === sectionIdx
												? 'bg-orange-100 text-orange-900'
												: 'hover:bg-gray-100',
										)}
									>
										<div className="flex items-center justify-between">
											<span className="font-medium">Part {section.part_number}</span>
											<span className="text-xs text-gray-500">
												{answeredCount}/{sectionQuestions.length}
											</span>
										</div>
										<div className="text-xs text-gray-500 mt-0.5">
											{getPartLabel(section.part_number as number)}
										</div>
									</button>

									{/* Questions in section */}
									{currentSectionIndex === sectionIdx && (
										<div className="mt-1 ml-2 space-y-1">
											{sectionQuestions.map((q, qIdx) => {
												const answer = studentAnswersMap.get(q.id);
												const hasRecording = !!(
													answer?.answer_file_id || answer?.answer_file_url
												);

												return (
													<button
														key={q.id}
														type="button"
														onClick={() => {
															setCurrentQuestionIndex(qIdx);
														}}
														className={cn(
															'w-full text-left px-3 py-1.5 rounded text-sm flex items-center gap-2',
															currentQuestionIndex === qIdx
																? 'bg-orange-200 text-orange-900'
																: 'hover:bg-gray-100',
														)}
													>
														<span className="flex-shrink-0 w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center text-xs">
															{q.question_number}
														</span>
														<span className="flex-1 truncate text-xs">
															Q{q.question_number}
														</span>
														{hasRecording ? (
															<CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
														) : (
															<div className="w-4 h-4 rounded-full border-2 border-gray-300 flex-shrink-0" />
														)}
													</button>
												);
											})}
										</div>
									)}
								</div>
							);
						})}
					</div>
				</div>

				{/* Main content area with resizable panels in teacher mode */}
				{isTeacherMode ? (
					<ResizablePanelGroup direction="horizontal" className="flex-1">
						<ResizablePanel defaultSize={70} minSize={40}>
							<div className="flex flex-col h-full overflow-hidden">
								{/* Question header */}
								<div className="border-b px-6 py-2 bg-white flex-shrink-0 min-h-[56px] flex items-center justify-between">
									<div className="flex items-center gap-3">
										<span className="flex items-center justify-center w-10 h-10 rounded-full bg-orange-100 text-orange-700 font-bold">
											{getGlobalQuestionNumber()}
										</span>
										<div className="font-medium text-gray-900">
											Part {currentPartNumber} - {getPartLabel(currentPartNumber)}
										</div>
									</div>

									<div className="flex items-center gap-3">
										<div className="text-sm text-gray-500">
											{t('Question')} {getGlobalQuestionNumber()} {t('of')}{' '}
											{totalQuestions}
										</div>
									</div>
								</div>

								{/* Question content */}
								<div className="flex-1 overflow-auto p-6">
									<div className="max-w-3xl mx-auto space-y-6">
										{/* Part 2: Show Cue Card */}
										{currentPartNumber === 2 && (
											<div className="bg-amber-50 border border-amber-200 rounded-lg p-6 minimal-tiptap-editor">
												<div className="flex items-center gap-2 mb-3 text-amber-700">
													<FileText className="h-5 w-5" />
													<span className="font-semibold">Candidate Task Card</span>
												</div>
												{currentQuestion?.question_text && (
													<div
														className="tiptap ProseMirror prose prose-sm max-w-none [&_p]:my-2 [&_ul]:my-2 [&_ol]:my-2 [&_li]:my-1"
														dangerouslySetInnerHTML={{
															__html: DOMPurify.sanitize(currentQuestion.question_text),
														}}
													/>
												)}
												{currentSection?.content && (
													<div
														className="tiptap ProseMirror prose prose-sm max-w-none mt-4 text-gray-700 [&_p]:my-2 [&_ul]:my-2 [&_ol]:my-2 [&_li]:my-1"
														dangerouslySetInnerHTML={{
															__html: DOMPurify.sanitize(currentSection.content),
														}}
													/>
												)}
											</div>
										)}

										{/* Regular question (Part 1 & 3) */}
										{currentPartNumber !== 2 && currentQuestion?.question_text && (
											<div className="minimal-tiptap-editor">
												<h2 className="text-xl font-semibold text-gray-900 mb-2">
													{t('Question')}
												</h2>
												<div
													className="tiptap ProseMirror prose prose-lg max-w-none text-gray-800 [&_p]:my-2 [&_ul]:my-2 [&_ol]:my-2 [&_li]:my-1"
													dangerouslySetInnerHTML={{
														__html: DOMPurify.sanitize(currentQuestion.question_text),
													}}
												/>
											</div>
										)}

										{/* Recording playback */}
										<div>
											<h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
												<Mic className="h-5 w-5 text-orange-600" />
												{t("Student's Recording")}
											</h3>

											{audioFileId ? (
												<div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
													<AudioPlayer
														audioFileId={audioFileId}
														showSkipButtons={true}
														showVolumeControls={true}
													/>

													{answerData?.recording_duration && (
														<div className="text-sm text-gray-600 mt-3">
															{t('Duration')}:{' '}
															{`${Math.floor(Number(answerData.recording_duration) / 60)}:${String(Number(answerData.recording_duration) % 60).padStart(2, '0')}`}
														</div>
													)}
												</div>
											) : (
												<div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
													<div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-200 mb-4">
														<Mic className="h-8 w-8 text-gray-400" />
													</div>
													<p className="text-gray-500">
														{t('No recording submitted for this question')}
													</p>
												</div>
											)}
										</div>
									</div>
								</div>

								{/* Navigation footer */}
								<div className="border-t px-4 py-2 bg-white flex items-center justify-between flex-shrink-0">
									<Button
										variant="outline"
										onClick={goToPreviousQuestion}
										disabled={isFirstQuestion}
										className="gap-2"
									>
										<ChevronLeft className="h-4 w-4" />
										{t('Previous')}
									</Button>

									<div className="text-sm text-gray-500">
										{getGlobalQuestionNumber()} / {totalQuestions}
									</div>

									<Button
										variant="outline"
										onClick={goToNextQuestion}
										disabled={isLastQuestion}
										className="gap-2"
									>
										{t('Next')}
										<ChevronRight className="h-4 w-4" />
									</Button>
								</div>
							</div>
						</ResizablePanel>

						<ResizableHandle withHandle />

						{/* Right sidebar - Teacher Feedback & Scoring by Criteria */}
						<ResizablePanel defaultSize={50} minSize={25}>
							<div className="h-full bg-gray-50 flex flex-col">
								<div className="px-4 py-3 border-b bg-white flex items-center justify-between min-h-[56px]">
									<h3 className="font-semibold text-gray-900">
										{t('Scoring by Criteria')}
									</h3>
									{overallBandScore !== '' && (
										<Badge className="bg-orange-600 text-white">
											{t('Overall')}: {overallBandScore}
										</Badge>
									)}
								</div>
								<div className="flex-1 overflow-auto p-4 space-y-6">
									{/* Criteria scoring */}
									{(Object.keys(SPEAKING_CRITERIA_LABELS) as SpeakingCriterionKey[]).map(
										(criterion) => (
											<div
												key={criterion}
												className="space-y-2 pb-4 w-full border-b border-gray-200 last:border-0"
											>
												<div className="flex justify-between w-full items-center">
													<Label className="text-sm font-medium text-gray-900">
														{t(SPEAKING_CRITERIA_LABELS[criterion])}
													</Label>
													<div className="w-20 flex-shrink-0">
														<Input
															type="number"
															min={0}
															max={9}
															step={0.5}
															value={criteriaScores[criterion].score}
															onChange={(e) =>
																handleCriterionScoreChange(criterion, e.target.value)
															}
															placeholder="0-9"
															className="h-8 text-center"
														/>
													</div>
												</div>
												<Textarea
													value={criteriaScores[criterion].feedback}
													onChange={(e) =>
														handleCriterionFeedbackChange(criterion, e.target.value)
													}
													placeholder={t(
														`Feedback for ${SPEAKING_CRITERIA_LABELS[criterion]}...`,
													)}
													rows={3}
													className="resize-none text-sm"
												/>
											</div>
										),
									)}
								</div>

								{/* Submit Button */}
								<div className="border-t p-2 bg-white">
									<Button
										onClick={handleSubmit}
										disabled={isSubmitting || !allCriteriaScored}
										className={cn(
											'w-full gap-2',
											allCriteriaScored && !isSubmitting
												? 'bg-green-600 hover:bg-green-700'
												: '',
										)}
									>
										<Save className="h-4 w-4" />
										{t('Submit Score')}
										{overallBandScore !== '' && ` (${overallBandScore})`}
									</Button>
								</div>
							</div>
						</ResizablePanel>
					</ResizablePanelGroup>
				) : (
					/* Student mode - with resizable panels when teacher feedback exists */
					<ResizablePanelGroup direction="horizontal" className="flex-1">
						<ResizablePanel defaultSize={hasTeacherFeedback ? 70 : 100} minSize={40}>
							<div className="flex-1 flex flex-col overflow-hidden h-full">
								{/* Question header */}
								<div className="border-b px-6 py-2 bg-white flex-shrink-0 min-h-[56px] flex items-center justify-between">
									<div className="flex items-center gap-3">
										<span className="flex items-center justify-center w-10 h-10 rounded-full bg-orange-100 text-orange-700 font-bold">
											{getGlobalQuestionNumber()}
										</span>
										<div className="font-medium text-gray-900">
											Part {currentPartNumber} - {getPartLabel(currentPartNumber)}
										</div>
									</div>

									<div className="flex items-center gap-3">
										<div className="text-sm text-gray-500">
											{t('Question')} {getGlobalQuestionNumber()} {t('of')}{' '}
											{totalQuestions}
										</div>

										{/* Tips & Vocabulary Drawer - Only shown in student mode */}
										{(speakingTips?.tips ||
											speakingTips?.commonMistakes ||
											speakingTips?.usefulVocabulary) && (
											<Sheet open={isTipsDrawerOpen} onOpenChange={setIsTipsDrawerOpen}>
												<SheetTrigger asChild>
													<Button
														variant="outline"
														size="sm"
														className="gap-2 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200 hover:from-blue-100 hover:to-purple-100"
													>
														<Lightbulb className="h-4 w-4 text-blue-600" />
														{t('Tips & Vocabulary')}
													</Button>
												</SheetTrigger>
												<SheetContent side="right" className="w-[40%] flex flex-col">
													<SheetHeader>
														<SheetTitle className="flex items-center gap-2">
															<Lightbulb className="h-5 w-5 text-blue-600" />
															{t('Speaking Tips & Vocabulary')}
														</SheetTitle>
													</SheetHeader>
													<Tabs
														defaultValue={
															speakingTips?.tips
																? 'tips'
																: speakingTips?.commonMistakes
																	? 'mistakes'
																	: 'vocabulary'
														}
														className="mt-4 flex-1 flex flex-col"
													>
														<TabsList className="grid w-full grid-cols-3">
															{speakingTips?.tips && (
																<TabsTrigger value="tips" className="gap-1">
																	<Lightbulb className="h-4 w-4" />
																	{t('Tips')}
																</TabsTrigger>
															)}
															{speakingTips?.commonMistakes && (
																<TabsTrigger value="mistakes" className="gap-1">
																	<AlertCircle className="h-4 w-4" />
																	{t('Mistakes')}
																</TabsTrigger>
															)}
															{speakingTips?.usefulVocabulary && (
																<TabsTrigger value="vocabulary" className="gap-1">
																	<BookOpen className="h-4 w-4" />
																	{t('Vocabulary')}
																</TabsTrigger>
															)}
														</TabsList>

														<div className="flex-1 overflow-y-auto mt-4">
															{/* Tips Tab */}
															{speakingTips?.tips && (
																<TabsContent value="tips" className="mt-0 h-full">
																	<div className="bg-blue-50 border border-blue-200 rounded-lg p-4 minimal-tiptap-editor">
																		<div
																			className="tiptap ProseMirror prose prose-sm max-w-none text-blue-900 [&_p]:my-2 [&_ul]:my-2 [&_ol]:my-2 [&_li]:my-1"
																			dangerouslySetInnerHTML={{
																				__html: DOMPurify.sanitize(speakingTips.tips),
																			}}
																		/>
																	</div>
																</TabsContent>
															)}

															{/* Common Mistakes Tab */}
															{speakingTips?.commonMistakes && (
																<TabsContent value="mistakes" className="mt-0 h-full">
																	<div className="bg-red-50 border border-red-200 rounded-lg p-4 minimal-tiptap-editor">
																		<div
																			className="tiptap ProseMirror prose prose-sm max-w-none text-red-900 [&_p]:my-2 [&_ul]:my-2 [&_ol]:my-2 [&_li]:my-1"
																			dangerouslySetInnerHTML={{
																				__html: DOMPurify.sanitize(speakingTips.commonMistakes),
																			}}
																		/>
																	</div>
																</TabsContent>
															)}

															{/* Useful Vocabulary Tab */}
															{speakingTips?.usefulVocabulary && (
																<TabsContent value="vocabulary" className="mt-0 h-full">
																	<div className="bg-purple-50 border border-purple-200 rounded-lg p-4 minimal-tiptap-editor">
																		<div
																			className="tiptap ProseMirror prose prose-sm max-w-none text-purple-900 [&_p]:my-2 [&_ul]:my-2 [&_ol]:my-2 [&_li]:my-1"
																			dangerouslySetInnerHTML={{
																				__html: DOMPurify.sanitize(speakingTips.usefulVocabulary),
																			}}
																		/>
																	</div>
																</TabsContent>
															)}
														</div>
													</Tabs>
												</SheetContent>
											</Sheet>
										)}
									</div>
								</div>

								{/* Question content */}
								<div className="flex-1 overflow-auto p-6">
									<div className="max-w-3xl mx-auto space-y-6">
										{/* Part 2: Show Cue Card */}
										{currentPartNumber === 2 && (
											<div className="bg-amber-50 border border-amber-200 rounded-lg p-6 minimal-tiptap-editor">
												<div className="flex items-center gap-2 mb-3 text-amber-700">
													<FileText className="h-5 w-5" />
													<span className="font-semibold">Candidate Task Card</span>
												</div>
												{currentQuestion?.question_text && (
													<div
														className="tiptap ProseMirror prose prose-sm max-w-none [&_p]:my-2 [&_ul]:my-2 [&_ol]:my-2 [&_li]:my-1"
														dangerouslySetInnerHTML={{
															__html: DOMPurify.sanitize(currentQuestion.question_text),
														}}
													/>
												)}
												{currentSection?.content && (
													<div
														className="tiptap ProseMirror prose prose-sm max-w-none mt-4 text-gray-700 [&_p]:my-2 [&_ul]:my-2 [&_ol]:my-2 [&_li]:my-1"
														dangerouslySetInnerHTML={{
															__html: DOMPurify.sanitize(currentSection.content),
														}}
													/>
												)}
											</div>
										)}

										{/* Regular question (Part 1 & 3) */}
										{currentPartNumber !== 2 && currentQuestion?.question_text && (
											<div className="minimal-tiptap-editor">
												<h2 className="text-xl font-semibold text-gray-900 mb-2">
													{t('Question')}
												</h2>
												<div
													className="tiptap ProseMirror prose prose-lg max-w-none text-gray-800 [&_p]:my-2 [&_ul]:my-2 [&_ol]:my-2 [&_li]:my-1"
													dangerouslySetInnerHTML={{
														__html: DOMPurify.sanitize(currentQuestion.question_text),
													}}
												/>
											</div>
										)}

										{/* Recording playback */}
										<div>
											<h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
												<Mic className="h-5 w-5 text-orange-600" />
												{t("Student's Recording")}
											</h3>

											{audioFileId ? (
												<div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
													<AudioPlayer
														audioFileId={audioFileId}
														showSkipButtons={true}
														showVolumeControls={true}
													/>

													{answerData?.recording_duration && (
														<div className="text-sm text-gray-600 mt-3">
															{t('Duration')}:{' '}
															{`${Math.floor(Number(answerData.recording_duration) / 60)}:${String(Number(answerData.recording_duration) % 60).padStart(2, '0')}`}
														</div>
													)}
												</div>
											) : (
												<div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
													<div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-200 mb-4">
														<Mic className="h-8 w-8 text-gray-400" />
													</div>
													<p className="text-gray-500">
														{t('No recording submitted for this question')}
													</p>
												</div>
											)}
										</div>

										{/* Sample Answer Section - Only shown in student mode */}
										{questionConfig?.sampleAnswer && (
											<div className="bg-green-50 border border-green-200 rounded-lg p-4 minimal-tiptap-editor">
												<h3 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
													<CheckCircle className="h-5 w-5" />
													{t('Sample Answer')}
												</h3>
												<div
													className="tiptap ProseMirror prose prose-sm max-w-none text-green-900 [&_p]:my-2 [&_ul]:my-2 [&_ol]:my-2 [&_li]:my-1"
													dangerouslySetInnerHTML={{
														__html: DOMPurify.sanitize(questionConfig.sampleAnswer),
													}}
												/>
											</div>
										)}

										{/* Explanation from question - only in student mode */}
										{currentQuestion?.explanation && (
											<div className="bg-amber-50 border border-amber-200 rounded-lg p-4 minimal-tiptap-editor">
												<h3 className="font-semibold text-amber-800 mb-3 flex items-center gap-2">
													<Lightbulb className="h-5 w-5" />
													{t('Explanation')}
												</h3>
												<div
													className="tiptap ProseMirror prose prose-sm max-w-none text-amber-900 [&_p]:my-2 [&_ul]:my-2 [&_ol]:my-2 [&_li]:my-1"
													dangerouslySetInnerHTML={{
														__html: DOMPurify.sanitize(currentQuestion.explanation),
													}}
												/>
											</div>
										)}
									</div>
								</div>

								{/* Navigation footer */}
								<div className="border-t px-4 py-2 bg-white flex items-center justify-between flex-shrink-0">
									<Button
										variant="outline"
										onClick={goToPreviousQuestion}
										disabled={isFirstQuestion}
										className="gap-2"
									>
										<ChevronLeft className="h-4 w-4" />
										{t('Previous')}
									</Button>

									<div className="text-sm text-gray-500">
										{getGlobalQuestionNumber()} / {totalQuestions}
									</div>

									<Button
										variant="outline"
										onClick={goToNextQuestion}
										disabled={isLastQuestion}
										className="gap-2"
									>
										{t('Next')}
										<ChevronRight className="h-4 w-4" />
									</Button>
								</div>
							</div>
						</ResizablePanel>

						{/* Right Panel - Teacher Feedback (student mode, read-only) */}
						{hasTeacherFeedback && (
							<>
								<ResizableHandle withHandle />
								<ResizablePanel defaultSize={30} minSize={25}>
									<div className="h-full bg-purple-50 overflow-hidden flex flex-col">
										{/* Header */}
										<div className="px-4 py-3 border-b bg-white flex items-center justify-between min-h-[56px] flex-shrink-0">
											<h3 className="font-semibold text-purple-900 flex items-center gap-2">
												<Star className="h-5 w-5" />
												{t("Teacher's Feedback")}
											</h3>
											{teacherOverallScore !== undefined && (
												<Badge className="bg-orange-600 text-white">
													{t('Overall')}: {teacherOverallScore}
												</Badge>
											)}
										</div>

										{/* Scrollable content area */}
										<div className="flex-1 overflow-y-auto p-4 space-y-4">
											{/* Criteria feedback */}
											{(
												Object.keys(SPEAKING_CRITERIA_LABELS) as SpeakingCriterionKey[]
											).map((criterion) => {
												const data = criteriaScores[criterion];
												if (data.score === '' && !data.feedback) return null;
												return (
													<div
														key={criterion}
														className="border border-purple-200 rounded-lg p-4 bg-white"
													>
														<div className="flex items-center justify-between mb-2">
															<span className="font-medium text-purple-900">
																{t(SPEAKING_CRITERIA_LABELS[criterion])}
															</span>
															{data.score !== '' && (
																<Badge
																	variant="outline"
																	className="text-purple-700 border-purple-300"
																>
																	{String(data.score)}
																</Badge>
															)}
														</div>
														{data.feedback && (
															<p className="text-purple-800 text-sm">{data.feedback}</p>
														)}
													</div>
												);
											})}
										</div>
									</div>
								</ResizablePanel>
							</>
						)}
					</ResizablePanelGroup>
				)}
			</div>
		</div>
	);
}
