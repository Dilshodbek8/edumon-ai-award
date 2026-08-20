import type { StudentAnswerWithQuestionDto } from '@esm-front/shared';
import {
	Badge,
	Button,
	Card,
	IELTSListeningReview,
} from '@esm-front/shared-ui';
import { FileText, Maximize2, Minimize2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStudentHomeworkStore } from '../../store/student-homework-store';

interface ListeningReviewPageProps {
	readonly onBack: () => void;
	readonly onBackToResults: () => void;
}

export function ListeningReviewPage({
	onBack: _onBack,
	onBackToResults,
}: ListeningReviewPageProps) {
	const { t } = useTranslation();
	const { studentAnswers, homework } = useStudentHomeworkStore();

	const test = homework?.test;
	const sections =
		test?.sections?.filter((s) => s.skill_type === 'LISTENING') || [];

	const [isFullscreen, setIsFullscreen] = useState(false);

	const toggleFullscreen = () => {
		if (!isFullscreen) {
			document.documentElement.requestFullscreen?.();
		} else {
			document.exitFullscreen?.();
		}
		setIsFullscreen(!isFullscreen);
	};

	// Build student answers map
	const studentAnswersMap = useMemo(() => {
		const answersMap = new Map<string, StudentAnswerWithQuestionDto>();
		studentAnswers?.forEach((answer) => {
			if (answer.test_question_id) {
				answersMap.set(answer.test_question_id, answer);
			}
		});
		return answersMap;
	}, [studentAnswers]);

	if (!sections || sections.length === 0 || !test) {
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
						<Badge variant="outline">IELTS Listening Review</Badge>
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

			{/* Main content - use shared component */}
			<div className="flex-1 overflow-hidden px-2">
				<IELTSListeningReview
					sections={sections}
					studentAnswersMap={studentAnswersMap}
					test={test}
				/>
			</div>
		</Card>
	);
}
