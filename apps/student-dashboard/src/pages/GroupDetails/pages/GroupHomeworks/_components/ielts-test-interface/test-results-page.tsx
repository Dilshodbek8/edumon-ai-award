import type {
	StudentAnswerWithQuestionDto,
	StudentHomeworkWithFullHomeworkDto,
	TestSectionEntitySkillType,
} from '@esm-front/shared';
import { Button, Card, Loader } from '@esm-front/shared-ui';
import { CheckCircle, Home, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useStudentHomeworkStore } from '../../store/student-homework-store';

interface TestResultsPageProps {
	readonly studentAnswers: StudentAnswerWithQuestionDto[];
	readonly totalQuestions: number;
	readonly onViewCorrectAnswers?: () => void;
	readonly onRefetchResults?: () => void;
	readonly studentHomework?: StudentHomeworkWithFullHomeworkDto;
	readonly sectionIds?: string[];
	readonly skillType?: TestSectionEntitySkillType;
	readonly allQuestions?: any[]; // Array of all test questions
}

export function TestResultsPage({
	studentAnswers,
	totalQuestions,
	onViewCorrectAnswers,
	onRefetchResults,
	studentHomework,
	sectionIds,
	skillType,
	allQuestions = [],
}: TestResultsPageProps) {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { exitFullscreen } = useStudentHomeworkStore();
	const [showCorrectAnswers, setShowCorrectAnswers] = useState(false);
	const [isLoading, setIsLoading] = useState(true);

	// Refetch results when component mounts (only once)
	useEffect(() => {
		const fetchResults = async () => {
			setIsLoading(true);
			if (onRefetchResults) {
				await onRefetchResults();
			}
			// Wait a bit to ensure data is fully loaded
			setTimeout(() => {
				setIsLoading(false);
			}, 500);
		};
		fetchResults();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	// Calculate results - sum up points_earned for accurate scoring
	// Filter out child questions and duplicates to avoid double-counting
	const { score } = useMemo(() => {
		// Build a map of all questions
		const questionMap = new Map();
		allQuestions.forEach((q) => {
			questionMap.set(q.id, q);
		});

		// Deduplicate student answers by keeping only the latest answer for each question
		// (in case of multiple submissions for the same question)
		const answersByQuestionId = new Map();
		studentAnswers.forEach((answer) => {
			const existingAnswer = answersByQuestionId.get(answer.test_question_id);
			// Keep the answer with the highest points_earned, or the latest one if equal
			if (
				!existingAnswer ||
				(answer.points_earned || 0) >= (existingAnswer.points_earned || 0)
			) {
				answersByQuestionId.set(answer.test_question_id, answer);
			}
		});

		// Filter to only include non-child questions
		const filteredAnswers = Array.from(answersByQuestionId.values()).filter(
			(answer) => {
				const question = questionMap.get(answer.test_question_id);
				// Include if question doesn't exist, is not a linked child, or if allQuestions is empty
				return (
					!question || !question.linked_question_id || allQuestions.length === 0
				);
			},
		);

		const totalPoints = filteredAnswers.reduce((sum, answer) => {
			return sum + (answer.points_earned || 0);
		}, 0);

		return {
			score: totalPoints,
		};
	}, [studentAnswers, allQuestions]);

	// Create answer sheet data with correct answers
	const answerSheet = useMemo(() => {
		const sheet: Array<{
			questionNumber: string; // Changed to string to support ranges like "39-40"
			isCorrect: boolean | null;
			correctAnswer: string;
			userAnswer: string;
			pointsEarned: number;
			maxPoints: number;
		}> = [];

		// If allQuestions is not provided, fall back to simple display
		if (!allQuestions || allQuestions.length === 0) {
			for (let i = 1; i <= totalQuestions; i++) {
				const answer = studentAnswers.find(
					(a) => a.test_question?.question_number === i,
				);

				sheet.push({
					questionNumber: String(i),
					isCorrect: answer?.is_correct || null,
					correctAnswer: 'N/A',
					userAnswer: answer?.answer_data?.answer
						? String(answer.answer_data.answer)
						: 'N/A',
					pointsEarned: answer?.points_earned || 0,
					maxPoints: 1, // Default to 1 point per question
				});
			}
			return sheet;
		}

		// Build a map of all questions by question number
		const questionsByNumber = new Map();
		allQuestions.forEach((q) => {
			questionsByNumber.set(q.question_number, q);
		});

		// Build a map of student answers by question_id
		const answersByQuestionId = new Map();
		studentAnswers.forEach((answer) => {
			if (answer.test_question_id) {
				answersByQuestionId.set(answer.test_question_id, answer);
			}
		});

		// Build parent-children relationship map from allQuestions
		const parentChildren = new Map(); // parentQuestionId -> [childQuestionNumbers]
		allQuestions.forEach((q) => {
			if (q.linked_question_id) {
				if (!parentChildren.has(q.linked_question_id)) {
					parentChildren.set(q.linked_question_id, []);
				}
				parentChildren.get(q.linked_question_id).push(q.question_number);
			}
		});

		// Track which question numbers have been processed
		const processedQuestions = new Set<number>();

		// Loop through all questions from 1 to totalQuestions
		for (let i = 1; i <= totalQuestions; i++) {
			// Skip if already processed as part of a linked group
			if (processedQuestions.has(i)) {
				continue;
			}

			const question = questionsByNumber.get(i);
			if (!question) {
				// Question doesn't exist - mark as processed
				processedQuestions.add(i);
				sheet.push({
					questionNumber: String(i),
					isCorrect: null,
					correctAnswer: 'N/A',
					userAnswer: 'N/A',
					pointsEarned: 0,
					maxPoints: 1,
				});
				continue;
			}

			// Check if this is a child question
			if (question.linked_question_id) {
				// This is a child - skip it, will be processed with parent
				processedQuestions.add(i);
				continue;
			}

			// Check if this is a parent question (has children)
			const childQuestionNumbers = parentChildren.get(question.id);
			const isParentQuestion =
				childQuestionNumbers && childQuestionNumbers.length > 0;

			let questionNumberDisplay = String(i);
			let isCorrect: boolean | null = null;
			let correctAnswer = 'N/A';
			let userAnswer = 'N/A';

			if (isParentQuestion) {
				// This is a parent question with linked children
				const allLinkedNumbers = [i, ...childQuestionNumbers].sort((a, b) => a - b);

				// Mark all as processed
				allLinkedNumbers.forEach((num) => {
					processedQuestions.add(num);
				});

				// Create display string (e.g., "39-40")
				questionNumberDisplay = `${allLinkedNumbers[0]}-${allLinkedNumbers[allLinkedNumbers.length - 1]}`;

				// Calculate max points (number of linked questions)
				const maxPoints = allLinkedNumbers.length;

				// Get parent's answer
				const parentAnswer = answersByQuestionId.get(question.id);
				if (parentAnswer) {
					isCorrect = parentAnswer.is_correct;
					const pointsEarned = parentAnswer.points_earned || 0;

					// Get correct answer from parent's config
					const config = question.question_config as unknown;
					if (config && typeof config === 'object') {
						const cfg = config as Record<string, unknown>;
						if (cfg.correctAnswers && Array.isArray(cfg.correctAnswers)) {
							correctAnswer = cfg.correctAnswers.join(', ');
						} else if (cfg.correctAnswer) {
							correctAnswer = String(cfg.correctAnswer);
						} else if (cfg.options && Array.isArray(cfg.options)) {
							const correctOptions = cfg.options
								.filter((opt: Record<string, unknown>) => opt.isCorrect === true)
								.map((opt: Record<string, unknown>) => opt.key || opt.text);
							if (correctOptions.length > 0) {
								correctAnswer = correctOptions.join(', ');
							}
						}
					}

					// Get user's answer from parent
					if (
						parentAnswer.answer_data?.answer !== undefined &&
						parentAnswer.answer_data?.answer !== null
					) {
						const answerValue = parentAnswer.answer_data.answer;
						if (Array.isArray(answerValue)) {
							userAnswer = answerValue.join(', ');
						} else {
							userAnswer = String(answerValue);
						}
					} else if (parentAnswer.text_answer) {
						userAnswer = parentAnswer.text_answer;
					}

					sheet.push({
						questionNumber: questionNumberDisplay,
						isCorrect,
						correctAnswer,
						userAnswer,
						pointsEarned,
						maxPoints,
					});
				} else {
					sheet.push({
						questionNumber: questionNumberDisplay,
						isCorrect: null,
						correctAnswer,
						userAnswer: 'N/A',
						pointsEarned: 0,
						maxPoints,
					});
				}
				continue;
			}

			// Regular question (not linked)
			processedQuestions.add(i);

			const answer = answersByQuestionId.get(question.id);
			if (answer) {
				isCorrect = answer.is_correct;
				const pointsEarned = answer.points_earned || 0;
				const maxPoints = 1; // Regular questions are 1 point each

				// Get correct answer
				const config = question.question_config as unknown;
				if (config && typeof config === 'object') {
					const cfg = config as Record<string, unknown>;
					if (cfg.correctAnswers && Array.isArray(cfg.correctAnswers)) {
						correctAnswer = cfg.correctAnswers.join(', ');
					} else if (cfg.correctAnswer) {
						correctAnswer = String(cfg.correctAnswer);
					} else if (cfg.options && Array.isArray(cfg.options)) {
						const correctOptions = cfg.options
							.filter((opt: Record<string, unknown>) => opt.isCorrect === true)
							.map((opt: Record<string, unknown>) => opt.key || opt.text);
						if (correctOptions.length > 0) {
							correctAnswer = correctOptions.join(', ');
						}
					}
				}

				// Get user's answer
				if (
					answer.answer_data?.answer !== undefined &&
					answer.answer_data?.answer !== null
				) {
					const answerValue = answer.answer_data.answer;
					if (Array.isArray(answerValue)) {
						userAnswer = answerValue.join(', ');
					} else {
						userAnswer = String(answerValue);
					}
				} else if (answer.text_answer) {
					userAnswer = answer.text_answer;
				}

				sheet.push({
					questionNumber: questionNumberDisplay,
					isCorrect,
					correctAnswer,
					userAnswer,
					pointsEarned,
					maxPoints,
				});
			} else {
				// No answer found - show N/A
				const config = question.question_config as unknown;
				if (config && typeof config === 'object') {
					const cfg = config as Record<string, unknown>;
					if (cfg.correctAnswers && Array.isArray(cfg.correctAnswers)) {
						correctAnswer = cfg.correctAnswers.join(', ');
					} else if (cfg.correctAnswer) {
						correctAnswer = String(cfg.correctAnswer);
					} else if (cfg.options && Array.isArray(cfg.options)) {
						const correctOptions = cfg.options
							.filter((opt: Record<string, unknown>) => opt.isCorrect === true)
							.map((opt: Record<string, unknown>) => opt.key || opt.text);
						if (correctOptions.length > 0) {
							correctAnswer = correctOptions.join(', ');
						}
					}
				}

				sheet.push({
					questionNumber: questionNumberDisplay,
					isCorrect: null,
					correctAnswer,
					userAnswer: 'N/A',
					pointsEarned: 0,
					maxPoints: 1,
				});
			}
		}

		return sheet;
	}, [studentAnswers, totalQuestions, allQuestions]);

	// Split answer sheet into two columns
	const midpoint = Math.ceil(answerSheet.length / 2);
	const leftColumn = answerSheet.slice(0, midpoint);
	const rightColumn = answerSheet.slice(midpoint);

	if (isLoading) {
		return (
			<Card className="max-w-4xl mx-2 sm:mx-auto mt-4 sm:mt-8 p-4 sm:p-8">
				<Loader />
			</Card>
		);
	}

	return (
		<Card className="max-w-4xl mx-2 sm:mx-auto mt-4 sm:mt-8 p-4 sm:p-8">
			{/* Header */}
			<div className="text-center mb-4 sm:mb-6">
				<div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-green-100 mb-3 sm:mb-4">
					<CheckCircle className="w-7 h-7 sm:w-10 sm:h-10 text-green-600" />
				</div>
				<h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">
					{t('Test Complete!')}
				</h1>
				<p className="text-xs sm:text-sm text-gray-600">
					{t('Here are your results')}
				</p>
			</div>

			{/* Score */}
			<div className="text-center mb-6 sm:mb-8">
				<p className="text-xs sm:text-sm text-gray-600 mb-2">{t('Your Score:')}</p>
				<p className="text-3xl sm:text-4xl font-bold">
					<span className="text-red-500">{score}</span>
					<span className="text-gray-400"> / </span>
					<span className="text-gray-900">{totalQuestions}</span>
				</p>

				{/* IELTS Skill Scores and Section Scores */}
				{studentHomework &&
					(studentHomework.skill_scores || studentHomework.section_scores) && (
						<div className="mt-6 space-y-4">
							{/* Skill Scores (Band Scores) */}
							{studentHomework.skill_scores &&
								typeof studentHomework.skill_scores === 'object' &&
								Object.keys(studentHomework.skill_scores).length > 0 && (
									<div className="flex flex-col items-center gap-2">
										<p className="text-sm font-semibold text-gray-700">
											{t('Skill Band Scores')}
										</p>
										<div className="flex flex-wrap justify-center gap-3">
											{Object.entries(studentHomework.skill_scores)
												.filter(([skill]) => skillType && skill === skillType)
												.map(([skill, bandScore]: [string, unknown]) => (
													<div
														key={skill}
														className="px-4 py-2 bg-blue-50 rounded-lg border border-blue-200"
													>
														<span className="text-xs font-medium text-gray-600">
															{skill}:
														</span>
														<span className="ml-2 text-lg font-bold text-blue-600">
															{String(bandScore)}
														</span>
													</div>
												))}
										</div>
									</div>
								)}

							{/* Section Scores */}
							{studentHomework.section_scores &&
								typeof studentHomework.section_scores === 'object' &&
								Object.keys(studentHomework.section_scores).length > 0 && (
									<div className="flex flex-col items-center gap-2">
										<p className="text-sm font-semibold text-gray-700">
											{t('Section Scores')}
										</p>
										<div className="flex flex-wrap justify-center gap-3">
											{Object.entries(studentHomework.section_scores)
												.filter(([sectionId]) => sectionIds?.includes(sectionId))
												.map(([sectionId, sectionScore]: [string, unknown], index) => (
													<div
														key={sectionId}
														className="px-4 py-2 bg-green-50 rounded-lg border border-green-200"
													>
														<span className="text-xs font-medium text-gray-600">
															{t('Section')} {index + 1}:
														</span>
														<span className="ml-2 text-lg font-bold text-green-600">
															{String(sectionScore)}
														</span>
													</div>
												))}
										</div>
									</div>
								)}
						</div>
					)}
			</div>

			{/* Answer Sheet */}
			<div className="mb-4 sm:mb-6">
				<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-3">
					<h2 className="text-base sm:text-lg font-semibold text-gray-900">
						{t('Answer Sheet')}
					</h2>
					<label className="flex items-center gap-2 cursor-pointer">
						<span className="text-xs sm:text-sm text-gray-700">
							{t('Show Correct Answers')}
						</span>
						<div className="relative">
							<input
								type="checkbox"
								checked={showCorrectAnswers}
								onChange={(e) => setShowCorrectAnswers(e.target.checked)}
								className="sr-only peer"
							/>
							<div className="w-10 h-5 sm:w-11 sm:h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 sm:after:h-5 sm:after:w-5 after:transition-all peer-checked:bg-red-500"></div>
						</div>
					</label>
				</div>

				<div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
					{/* Left Column */}
					<div className="space-y-2">
						{leftColumn.map((item) => (
							<div
								key={item.questionNumber}
								className={`flex items-center gap-2 px-3 py-2 rounded ${
									item.isCorrect === true
										? 'bg-green-50'
										: item.isCorrect === false
											? 'bg-red-50'
											: 'bg-gray-50'
								}`}
							>
								<span className="flex items-center justify-center min-w-8 h-8 px-2 rounded-full bg-gray-200 text-xs font-medium text-gray-700 flex-shrink-0">
									{item.questionNumber}
								</span>
								<span className="flex items-center justify-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-700 flex-shrink-0">
									{item.pointsEarned}
								</span>
								<div className="flex-1 min-w-0">
									{showCorrectAnswers ? (
										<div className="space-y-1">
											<div className="flex items-center gap-2">
												<span className="text-xs text-gray-600 flex-shrink-0">
													{t('Your answer:')}
												</span>
												<span
													className={`text-xs font-medium truncate ${
														item.isCorrect === true
															? 'text-green-700'
															: item.isCorrect === false
																? 'text-red-600'
																: 'text-gray-900'
													}`}
												>
													{item.userAnswer}
												</span>
											</div>
											<div className="flex items-center gap-2">
												<span className="text-xs text-green-700 flex-shrink-0">
													{t('Correct:')}
												</span>
												<span className="text-xs font-medium text-green-700 truncate">
													{item.correctAnswer}
												</span>
											</div>
										</div>
									) : (
										<span className="text-xs text-gray-500">{t('N/A')}</span>
									)}
								</div>
								{item.isCorrect === true && (
									<CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
								)}
								{item.isCorrect === false && (
									<XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
								)}
								{item.isCorrect === null && (
									<div className="w-5 h-5 rounded-full border-2 border-gray-300 flex-shrink-0" />
								)}
							</div>
						))}
					</div>

					{/* Right Column */}
					<div className="space-y-2">
						{rightColumn.map((item) => (
							<div
								key={item.questionNumber}
								className={`flex items-center gap-2 px-3 py-2 rounded ${
									item.isCorrect === true
										? 'bg-green-50'
										: item.isCorrect === false
											? 'bg-red-50'
											: 'bg-gray-50'
								}`}
							>
								<span className="flex items-center justify-center min-w-8 h-8 px-2 rounded-full bg-gray-200 text-xs font-medium text-gray-700 flex-shrink-0">
									{item.questionNumber}
								</span>
								<span className="flex items-center justify-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-700 flex-shrink-0">
									{item.pointsEarned}
								</span>
								<div className="flex-1 min-w-0">
									{showCorrectAnswers ? (
										<div className="space-y-1">
											<div className="flex items-center gap-2">
												<span className="text-xs text-gray-600 flex-shrink-0">
													{t('Your answer:')}
												</span>
												<span
													className={`text-xs font-medium truncate ${
														item.isCorrect === true
															? 'text-green-700'
															: item.isCorrect === false
																? 'text-red-600'
																: 'text-gray-900'
													}`}
												>
													{item.userAnswer}
												</span>
											</div>
											<div className="flex items-center gap-2">
												<span className="text-xs text-green-700 flex-shrink-0">
													{t('Correct:')}
												</span>
												<span className="text-xs font-medium text-green-700 truncate">
													{item.correctAnswer}
												</span>
											</div>
										</div>
									) : (
										<span className="text-xs text-gray-500">{t('N/A')}</span>
									)}
								</div>
								{item.isCorrect === true && (
									<CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
								)}
								{item.isCorrect === false && (
									<XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
								)}
								{item.isCorrect === null && (
									<div className="w-5 h-5 rounded-full border-2 border-gray-300 flex-shrink-0" />
								)}
							</div>
						))}
					</div>
				</div>
			</div>

			{/* Feedback Section - Commented out for now */}
			{/* <div className="mb-6">
				<h3 className="text-sm font-semibold text-gray-900 mb-3">
					{t('Leave Your Feedback')}
				</h3>
				<textarea
					placeholder={t('Please leave feedback...')}
					className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
					rows={4}
				/>
				<Button
					className="w-full mt-2 bg-red-400 hover:bg-red-500 text-white"
					size="sm"
				>
					{t('Submit Feedback')}
				</Button>
			</div> */}

			{/* Action Buttons */}
			<div
				className={`grid gap-2 ${onViewCorrectAnswers ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2'}`}
			>
				<Button
					variant="outline"
					size="sm"
					onClick={() => {
						exitFullscreen();
						navigate(-1);
					}}
					className="flex flex-col items-center py-2 sm:py-3 h-auto"
				>
					<Home className="w-4 h-4 sm:w-5 sm:h-5 mb-1" />
					<span className="text-[10px] sm:text-xs">{t('Back to Home')}</span>
				</Button>
				<Button
					variant="outline"
					size="sm"
					onClick={() => {
						// Navigate to skill selection page (All sections)
						window.location.reload();
					}}
					className="flex flex-col items-center py-2 sm:py-3 h-auto"
				>
					<span className="text-base sm:text-lg mb-1">📝</span>
					<span className="text-[10px] sm:text-xs">{t('All sections')}</span>
				</Button>
				{onViewCorrectAnswers && (
					<Button
						variant="outline"
						size="sm"
						onClick={onViewCorrectAnswers}
						className="flex flex-col items-center py-2 sm:py-3 h-auto col-span-2 sm:col-span-1"
					>
						<span className="text-base sm:text-lg mb-1">🔍</span>
						<span className="text-[10px] sm:text-xs">{t('Review Test')}</span>
					</Button>
				)}
			</div>
		</Card>
	);
}
