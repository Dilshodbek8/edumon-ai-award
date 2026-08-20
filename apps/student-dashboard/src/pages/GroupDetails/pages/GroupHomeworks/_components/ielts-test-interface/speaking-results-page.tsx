import type { TestSectionEntity } from '@esm-front/shared';
import { Button, Card, Loader } from '@esm-front/shared-ui';
import { CheckCircle, Home, Mic } from 'lucide-react';
import { useMemo, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useStudentHomeworkStore } from '../../store/student-homework-store';

interface SpeakingResultsPageProps {
	readonly sections: TestSectionEntity[];
	readonly studentAnswersMap: Map<string, any>;
	readonly onRefetchResults?: () => void;
	readonly onViewReview?: () => void;
	readonly onAllSections?: () => void;
}

export function SpeakingResultsPage({
	sections,
	studentAnswersMap,
	onRefetchResults,
	onViewReview,
	onAllSections,
}: SpeakingResultsPageProps) {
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

	// Get submission summary for each part
	const partSummaries = useMemo(() => {
		return sections.map((section) => {
			const questions =
				section.question_groups?.flatMap((g) => g.questions || []) || [];
			const answeredQuestions = questions.filter((q) => {
				const answer = studentAnswersMap.get(q.id);
				return !!(
					answer?.audio_url ||
					answer?.answer_file_id ||
					answer?.answer_file_url
				);
			});

			return {
				partNumber: section.part_number as number,
				title: section.title || getPartLabel(section.part_number as number),
				label: getPartLabel(section.part_number as number),
				totalQuestions: questions.length,
				answeredQuestions: answeredQuestions.length,
				isComplete: answeredQuestions.length === questions.length,
			};
		});
	}, [sections, studentAnswersMap]);

	// Calculate total stats
	const totalQuestions = partSummaries.reduce(
		(acc, p) => acc + p.totalQuestions,
		0,
	);
	const totalAnswered = partSummaries.reduce(
		(acc, p) => acc + p.answeredQuestions,
		0,
	);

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
							{t('Your speaking test has been submitted!')}
						</h1>
						<p className="text-sm text-gray-600">
							{t(
								'Your recordings will be reviewed by a teacher and graded according to IELTS criteria.',
							)}
						</p>
					</div>

					{/* Overall Summary */}
					<div className="mb-6 bg-orange-50 border border-orange-200 rounded-lg p-4">
						<div className="flex items-center justify-between">
							<div className="flex items-center gap-3">
								<div className="p-2 rounded-full bg-orange-100">
									<Mic className="w-5 h-5 text-orange-600" />
								</div>
								<div>
									<h3 className="font-medium text-orange-900">
										{t('Speaking Test Complete')}
									</h3>
									<p className="text-sm text-orange-700">
										{totalAnswered} / {totalQuestions} {t('questions recorded')}
									</p>
								</div>
							</div>
							{totalAnswered === totalQuestions ? (
								<CheckCircle className="w-6 h-6 text-green-600" />
							) : (
								<span className="text-amber-500">⚠️</span>
							)}
						</div>
					</div>

					{/* Part Summary - Grid layout like writing-results-page */}
					<div className="mb-6">
						<h2 className="text-lg font-semibold text-gray-900 mb-3">
							{t('Submission Summary')}
						</h2>

						<div className="grid grid-cols-2 gap-3">
							{partSummaries.map((part) => (
								<div
									key={part.partNumber}
									className={`flex items-center gap-2 px-3 py-2 rounded ${
										part.isComplete
											? 'bg-green-50'
											: part.answeredQuestions > 0
												? 'bg-amber-50'
												: 'bg-red-50'
									}`}
								>
									<span className="flex items-center justify-center min-w-8 h-8 px-2 rounded-full bg-gray-200 text-xs font-medium text-gray-700 flex-shrink-0">
										{part.partNumber}
									</span>
									<div className="flex-1 min-w-0">
										<div className="flex items-center gap-2">
											<span className="text-xs font-medium text-gray-900 truncate">
												Part {part.partNumber}
											</span>
											<span className="text-xs text-gray-500">- {part.label}</span>
										</div>
										<div className="flex items-center gap-2">
											<span
												className={`text-xs font-medium ${
													part.isComplete ? 'text-green-600' : 'text-amber-600'
												}`}
											>
												{part.answeredQuestions} / {part.totalQuestions} {t('recorded')}
											</span>
										</div>
									</div>
									{part.isComplete ? (
										<CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
									) : part.answeredQuestions > 0 ? (
										<span className="text-amber-500 flex-shrink-0">⚠️</span>
									) : (
										<span className="text-red-500 flex-shrink-0">❌</span>
									)}
								</div>
							))}
						</div>
					</div>

					{/* What happens next */}
					<div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
						<h4 className="font-medium text-blue-900 mb-2">
							{t('What happens next?')}
						</h4>
						<ul className="text-sm text-blue-700 space-y-1">
							<li>• {t('Your teacher will listen to your recordings')}</li>
							<li>
								• {t('You will receive detailed feedback on each of the four criteria')}
							</li>
							<li>
								• {t('A band score (0-9) will be assigned based on your performance')}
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
