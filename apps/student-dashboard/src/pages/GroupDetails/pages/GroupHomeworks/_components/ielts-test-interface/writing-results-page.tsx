import type { TestSectionEntity } from '@esm-front/shared';
import { Button, Card, Loader } from '@esm-front/shared-ui';
import { CheckCircle, Home } from 'lucide-react';
import { useMemo, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useStudentHomeworkStore } from '../../store/student-homework-store';

interface WritingResultsPageProps {
	readonly sections: TestSectionEntity[];
	readonly studentAnswersMap: Map<string, any>;
	readonly onRefetchResults?: () => void;
	readonly onViewReview?: () => void;
	readonly onAllSections?: () => void;
}

export function WritingResultsPage({
	sections,
	studentAnswersMap,
	onRefetchResults,
	onViewReview,
	onAllSections,
}: WritingResultsPageProps) {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { exitFullscreen } = useStudentHomeworkStore();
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

	// Count words in text
	const countWords = (text: string): number => {
		if (!text) return 0;
		const strippedText = text.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ');
		const words = strippedText.trim().split(/\s+/).filter(Boolean);
		return words.length;
	};

	// Get submission summary for each task
	const taskSummaries = useMemo(() => {
		return sections.map((section, idx) => {
			const question = section.question_groups?.[0]?.questions?.[0];
			const answer = question ? studentAnswersMap.get(question.id) : null;
			const answerText = answer?.text_answer || '';
			const wordCount = countWords(answerText);
			const config = question?.question_config as
				| { minWords?: number }
				| undefined;
			const minWords = config?.minWords || (section.part_number === 1 ? 150 : 250);
			const meetsRequirement = wordCount >= minWords;

			return {
				taskNumber: idx + 1,
				partNumber: section.part_number as number,
				title: section.title || `Writing Task ${idx + 1}`,
				wordCount,
				minWords,
				meetsRequirement,
				timeAllowed: section.part_number === 1 ? 20 : 40,
				hasAnswer: !!answerText,
			};
		});
	}, [sections, studentAnswersMap]);

	if (isLoading) {
		return (
			<Card className="h-screen flex items-center justify-center">
				<Loader />
			</Card>
		);
	}

	return (
		<Card className="h-screen flex flex-col">
			{/* Main Content - Centered */}
			<div className="flex-1 flex items-center justify-center p-8 overflow-auto">
				<div className="max-w-2xl w-full">
					{/* Header */}
					<div className="text-center mb-6">
						<div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
							<CheckCircle className="w-10 h-10 text-green-600" />
						</div>
						<h1 className="text-2xl font-bold text-gray-900 mb-1">
							{t('Your writing has been submitted!')}
						</h1>
						<p className="text-sm text-gray-600">
							{t(
								'Your responses will be reviewed by a teacher and graded according to IELTS criteria.',
							)}
						</p>
					</div>

					{/* Task Summary */}
					<div className="mb-6">
						<h2 className="text-lg font-semibold text-gray-900 mb-3">
							{t('Submission Summary')}
						</h2>

						<div className="grid grid-cols-2 gap-3">
							{taskSummaries.map((task) => (
								<div
									key={task.taskNumber}
									className={`flex items-center gap-2 px-3 py-2 rounded ${
										task.meetsRequirement
											? 'bg-green-50'
											: task.hasAnswer
												? 'bg-amber-50'
												: 'bg-red-50'
									}`}
								>
									<span className="flex items-center justify-center min-w-8 h-8 px-2 rounded-full bg-gray-200 text-xs font-medium text-gray-700 flex-shrink-0">
										{task.partNumber}
									</span>
									<div className="flex-1 min-w-0">
										<div className="flex items-center gap-2">
											<span className="text-xs font-medium text-gray-900 truncate">
												Task {task.partNumber}
											</span>
											<span className="text-xs text-gray-500">
												({task.timeAllowed} min)
											</span>
										</div>
										<div className="flex items-center gap-2">
											<span
												className={`text-xs font-medium ${
													task.meetsRequirement ? 'text-green-600' : 'text-amber-600'
												}`}
											>
												{task.wordCount} / {task.minWords} words
											</span>
										</div>
									</div>
									{task.meetsRequirement ? (
										<CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
									) : task.hasAnswer ? (
										<span className="text-amber-500 flex-shrink-0">⚠️</span>
									) : (
										<span className="text-red-500 flex-shrink-0">❌</span>
									)}
								</div>
							))}
						</div>
					</div>

					{/* Grading Info */}
					<div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
						<h4 className="font-medium text-blue-900 mb-2">
							{t('Grading Criteria')}
						</h4>
						<p className="text-sm text-blue-800 mb-3">
							{t(
								'Your writing will be evaluated based on the official IELTS criteria:',
							)}
						</p>
						<ul className="text-sm text-blue-700 space-y-1">
							<li>
								• <strong>Task Achievement/Response</strong> -{' '}
								{t('How well you address the task')}
							</li>
							<li>
								• <strong>Coherence and Cohesion</strong> -{' '}
								{t('Organization and flow of ideas')}
							</li>
							<li>
								• <strong>Lexical Resource</strong> -{' '}
								{t('Vocabulary range and accuracy')}
							</li>
							<li>
								• <strong>Grammatical Range and Accuracy</strong> -{' '}
								{t('Grammar variety and correctness')}
							</li>
						</ul>
					</div>

					{/* Action Buttons */}
					<div
						className={`grid gap-2 ${onViewReview ? 'grid-cols-3' : 'grid-cols-2'}`}
					>
						<Button
							variant="outline"
							size="sm"
							onClick={() => {
								exitFullscreen();
								navigate(-1);
							}}
							className="flex flex-col items-center py-3 h-auto"
						>
							<Home className="w-5 h-5 mb-1" />
							<span className="text-xs">{t('Back to Home')}</span>
						</Button>
						<Button
							variant="outline"
							size="sm"
							onClick={onAllSections}
							className="flex flex-col items-center py-3 h-auto"
						>
							<span className="text-lg mb-1">📝</span>
							<span className="text-xs">{t('All sections')}</span>
						</Button>
						{onViewReview && (
							<Button
								variant="outline"
								size="sm"
								onClick={onViewReview}
								className="flex flex-col items-center py-3 h-auto"
							>
								<span className="text-lg mb-1">🔍</span>
								<span className="text-xs">{t('Review Test')}</span>
							</Button>
						)}
					</div>
				</div>
			</div>
		</Card>
	);
}
