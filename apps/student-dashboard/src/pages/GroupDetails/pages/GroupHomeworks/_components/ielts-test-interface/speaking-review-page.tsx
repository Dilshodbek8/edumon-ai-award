import type {
	StudentAnswerWithQuestionDto,
	TestSectionEntity,
} from '@esm-front/shared';
import {
	AudioPlayer,
	Badge,
	Button,
	Card,
	cn,
	ResizableHandle,
	ResizablePanel,
	ResizablePanelGroup,
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from '@esm-front/shared-ui';
import {
	CheckCircle,
	ChevronLeft,
	ChevronRight,
	FileText,
	Maximize2,
	Mic,
	Minimize2,
	Lightbulb,
	AlertCircle,
	BookOpen,
	Star,
} from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useStudentHomeworkStore } from '../../store/student-homework-store';

// IELTS Speaking criteria labels
const SPEAKING_CRITERIA_LABELS: Record<string, string> = {
	fluency_coherence: 'Fluency & Coherence',
	lexical_resource: 'Lexical Resource',
	grammatical_range: 'Grammatical Range & Accuracy',
	pronunciation: 'Pronunciation',
};

interface SpeakingReviewPageProps {
	readonly sections: TestSectionEntity[];
	readonly studentAnswersMap: Map<string, any>;
	readonly onBackToResults: () => void;
	readonly onRefetchResults?: () => Promise<void>;
}

export function SpeakingReviewPage({
	sections,
	studentAnswersMap: propAnswersMap,
	onBackToResults,
	onRefetchResults,
}: SpeakingReviewPageProps) {
	const { t } = useTranslation();
	const { homework, studentAnswers, studentHomework } =
		useStudentHomeworkStore();

	// Get teacher's criteria scores and feedback from skill_scores
	const teacherFeedback = useMemo(() => {
		const skillScores = studentHomework?.skill_scores as
			| Record<
					string,
					number | Record<string, { score: number; feedback?: string }>
			  >
			| undefined;

		const speakingScore = skillScores?.SPEAKING as number | undefined;
		const speakingCriteria = skillScores?.SPEAKING_CRITERIA as
			| Record<string, { score: number; feedback?: string }>
			| undefined;

		// Check if there's actual feedback content (not just an empty object)
		const hasCriteriaFeedback =
			speakingCriteria &&
			Object.values(speakingCriteria).some(
				(c) => c && (c.score !== undefined || c.feedback),
			);

		return {
			overallScore: speakingScore,
			criteria: speakingCriteria,
			hasFeedback: speakingScore !== undefined || hasCriteriaFeedback === true,
		};
	}, [studentHomework?.skill_scores]);

	const [isFullscreen, setIsFullscreen] = useState(false);
	const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
	const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
	const [isLoading, setIsLoading] = useState(true);
	const [isTipsDrawerOpen, setIsTipsDrawerOpen] = useState(false);

	// Refetch results when component mounts
	useEffect(() => {
		const fetchResults = async () => {
			setIsLoading(true);
			if (onRefetchResults) {
				await onRefetchResults();
			}
			setTimeout(() => {
				setIsLoading(false);
			}, 500);
		};
		fetchResults();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	// Build student answers map from store (like listening-review-page)
	const studentAnswersMap = useMemo(() => {
		const answersMap = new Map<string, StudentAnswerWithQuestionDto>();
		studentAnswers?.forEach((answer) => {
			if (answer.test_question_id) {
				answersMap.set(answer.test_question_id, answer);
			}
		});
		// If store is empty, fall back to props
		if (answersMap.size === 0) {
			return propAnswersMap;
		}
		return answersMap;
	}, [studentAnswers, propAnswersMap]);

	const currentSection = sections[currentSectionIndex];
	const currentPartNumber = currentSection?.part_number || 1;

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

	// Get audio file ID from answer (used to fetch full URL from backend)
	const audioFileId = currentAnswer?.answer_file_id || null;

	// Get test-level speaking tips from test config (stored at test level, not question level)
	const test = homework?.test;
	const testConfig = test?.config as
		| {
				speakingTips?: {
					usefulVocabulary?: string; // HTML content
					tips?: string; // HTML content
					commonMistakes?: string; // HTML content
				};
		  }
		| undefined;
	const speakingTips = testConfig?.speakingTips;

	// Get question-level sample answer from question_config
	const questionConfig = currentQuestion?.question_config as
		| {
				sampleAnswer?: string;
		  }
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

	const toggleFullscreen = () => {
		if (!isFullscreen) {
			document.documentElement.requestFullscreen?.();
		} else {
			document.exitFullscreen?.();
		}
		setIsFullscreen(!isFullscreen);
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

	if (isLoading) {
		return (
			<Card className="h-screen flex items-center justify-center">
				<div className="flex flex-col items-center gap-4">
					<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600" />
					<p className="text-muted-foreground">{t('Loading review...')}</p>
				</div>
			</Card>
		);
	}

	if (!sections || sections.length === 0) {
		return (
			<Card className="p-8">
				<div className="text-center text-muted-foreground">
					{t('No test sections available')}
				</div>
			</Card>
		);
	}

	return (
		<Card className="p-0 h-screen flex flex-col">
			{/* Header */}
			<div className="flex items-center justify-between border-b bg-muted/30 px-6 py-3 flex-shrink-0">
				<div className="flex items-center gap-4">
					<div className="flex items-center gap-2">
						<Badge
							variant="outline"
							className="bg-orange-50 text-orange-700 border-orange-200"
						>
							IELTS Speaking Review
						</Badge>
						<span className="text-muted-foreground text-sm">
							ID: {homework?.id?.slice(0, 8)}
						</span>
					</div>
				</div>

				{/* Right corner buttons */}
				<div className="flex items-center gap-2">
					<Button variant="ghost" size="sm" onClick={toggleFullscreen}>
						{isFullscreen ? (
							<Minimize2 className="h-4 w-4" />
						) : (
							<Maximize2 className="h-4 w-4" />
						)}
					</Button>
					<Button
						variant="ghost"
						size="sm"
						onClick={onBackToResults}
						className="gap-2"
					>
						<FileText className="h-4 w-4" />
						{t('Return results')}
					</Button>
				</div>
			</div>

			{/* Main content */}
			<div className="flex-1 overflow-hidden flex">
				{/* Left sidebar - Part navigation */}
				<div className="w-64 border-r bg-gray-50 flex flex-col flex-shrink-0">
					<div className="px-4 py-3 border-b bg-white flex items-center min-h-[64px]">
						<h3 className="font-semibold text-gray-900">{t('Parts')}</h3>
					</div>
					<div className="flex-1 overflow-auto p-2">
						{sections.map((section, sectionIdx) => {
							const sectionQuestions =
								section.question_groups?.flatMap((g) => g.questions || []) || [];
							const answeredCount = sectionQuestions.filter((q) => {
								const answer = studentAnswersMap.get(q.id);
								return !!(
									answer?.audio_url ||
									answer?.answer_file_id ||
									answer?.answer_file_url
								);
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
													answer?.audio_url ||
													answer?.answer_file_id ||
													answer?.answer_file_url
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

				{/* Main content area with resizable panels */}
				<ResizablePanelGroup direction="horizontal" className="flex-1">
					<ResizablePanel
						defaultSize={teacherFeedback.hasFeedback ? 70 : 100}
						minSize={40}
					>
						<div className="flex-1 flex flex-col overflow-hidden h-full">
							{/* Question header - aligned with sidebar header */}
							<div className="border-b px-6 py-2 bg-white flex-shrink-0 min-h-[64px] flex items-center justify-between">
								<div className="flex items-center gap-3">
									<span className="flex items-center justify-center w-10 h-10 rounded-full bg-orange-100 text-orange-700 font-bold">
										{getGlobalQuestionNumber()}
									</span>
									<div>
										<div className="font-medium text-gray-900">
											Part {currentPartNumber} - {getPartLabel(currentPartNumber)}
										</div>
										<div className="text-sm text-gray-500">
											{t('Question')} {getGlobalQuestionNumber()} {t('of')}{' '}
											{totalQuestions}
										</div>
									</div>
								</div>
								{/* Tips & Vocabulary Drawer */}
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
																	dangerouslySetInnerHTML={{ __html: speakingTips.tips }}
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
																		__html: speakingTips.commonMistakes,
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
																		__html: speakingTips.usefulVocabulary,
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
													dangerouslySetInnerHTML={{ __html: currentQuestion.question_text }}
												/>
											)}
											{currentSection?.content && (
												<div
													className="tiptap ProseMirror prose prose-sm max-w-none mt-4 text-gray-700 [&_p]:my-2 [&_ul]:my-2 [&_ol]:my-2 [&_li]:my-1"
													dangerouslySetInnerHTML={{ __html: currentSection.content }}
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
												dangerouslySetInnerHTML={{ __html: currentQuestion.question_text }}
											/>
										</div>
									)}

									{/* Recording playback */}
									<div>
										<h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
											<Mic className="h-5 w-5 text-orange-600" />
											{t('Your Recording')}
										</h3>

										{audioFileId ? (
											<div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
												<AudioPlayer
													audioFileId={audioFileId}
													showSkipButtons={true}
													showVolumeControls={true}
												/>

												{currentAnswer?.answer_data?.recording_duration && (
													<div className="text-sm text-gray-600 mt-3">
														{t('Duration')}:{' '}
														{Math.floor(currentAnswer.answer_data.recording_duration / 60)}:
														{String(
															currentAnswer.answer_data.recording_duration % 60,
														).padStart(2, '0')}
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

									{/* Sample Answer Section */}
									{questionConfig?.sampleAnswer && (
										<div className="bg-green-50 border border-green-200 rounded-lg p-4 minimal-tiptap-editor">
											<h3 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
												<CheckCircle className="h-5 w-5" />
												{t('Sample Answer')}
											</h3>
											<div
												className="tiptap ProseMirror prose prose-sm max-w-none text-green-900 [&_p]:my-2 [&_ul]:my-2 [&_ol]:my-2 [&_li]:my-1"
												dangerouslySetInnerHTML={{ __html: questionConfig.sampleAnswer }}
											/>
										</div>
									)}

									{/* Explanation/Feedback from question */}
									{currentQuestion?.explanation && (
										<div className="bg-amber-50 border border-amber-200 rounded-lg p-4 minimal-tiptap-editor">
											<h3 className="font-semibold text-amber-800 mb-3 flex items-center gap-2">
												<Lightbulb className="h-5 w-5" />
												{t('Explanation')}
											</h3>
											<div
												className="tiptap ProseMirror prose prose-sm max-w-none text-amber-900 [&_p]:my-2 [&_ul]:my-2 [&_ol]:my-2 [&_li]:my-1"
												dangerouslySetInnerHTML={{ __html: currentQuestion.explanation }}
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

					{/* Right Panel - Teacher Feedback */}
					{teacherFeedback.hasFeedback && (
						<>
							<ResizableHandle withHandle />
							<ResizablePanel defaultSize={30} minSize={25}>
								<div className="h-full bg-purple-50 overflow-hidden flex flex-col">
									{/* Header */}
									<div className="px-4 py-3 border-b bg-white flex items-center justify-between min-h-[64px] flex-shrink-0">
										<h3 className="font-semibold text-purple-900 flex items-center gap-2">
											<Star className="h-5 w-5" />
											{t("Teacher's Feedback")}
										</h3>
										{teacherFeedback.overallScore !== undefined && (
											<Badge className="bg-orange-600 text-white">
												{t('Overall')}: {teacherFeedback.overallScore}
											</Badge>
										)}
									</div>

									{/* Scrollable content area */}
									<div className="flex-1 overflow-y-auto p-4 space-y-4">
										{/* Criteria feedback */}
										{teacherFeedback.criteria &&
											Object.entries(SPEAKING_CRITERIA_LABELS).map(([key, label]) => {
												const data = teacherFeedback.criteria?.[key];
												if (!data || (data.score === undefined && !data.feedback))
													return null;
												return (
													<div
														key={key}
														className="border border-purple-200 rounded-lg p-4 bg-white"
													>
														<div className="flex items-center justify-between mb-2">
															<span className="font-medium text-purple-900">{t(label)}</span>
															{data.score !== undefined && (
																<Badge
																	variant="outline"
																	className="text-purple-700 border-purple-300"
																>
																	{data.score}
																</Badge>
															)}
														</div>
														{data.feedback && (
															<p className="text-purple-800 text-sm whitespace-pre-wrap">
																{data.feedback}
															</p>
														)}
													</div>
												);
											})}

										{/* Show message if no criteria feedback */}
										{(!teacherFeedback.criteria ||
											!Object.values(teacherFeedback.criteria).some(
												(c) => c && (c.score !== undefined || c.feedback),
											)) && (
											<div className="text-center text-muted-foreground py-4">
												{t('No feedback for this task yet')}
											</div>
										)}
									</div>
								</div>
							</ResizablePanel>
						</>
					)}
				</ResizablePanelGroup>
			</div>
		</Card>
	);
}
