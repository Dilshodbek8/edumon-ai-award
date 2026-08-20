import type { TestSectionEntity } from '@esm-front/shared';
import { Badge, Button, Card, IELTSWritingReview } from '@esm-front/shared-ui';
import { FileText, Maximize2, Minimize2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStudentHomeworkStore } from '../../store/student-homework-store';

interface WritingReviewPageProps {
	readonly sections: TestSectionEntity[];
	readonly studentAnswersMap: Map<string, any>;
	readonly onBackToResults: () => void;
}

export function WritingReviewPage({
	sections,
	studentAnswersMap,
	onBackToResults,
}: WritingReviewPageProps) {
	const { t } = useTranslation();
	const { homework, studentHomework } = useStudentHomeworkStore();

	const [isFullscreen, setIsFullscreen] = useState(false);

	const toggleFullscreen = () => {
		if (!isFullscreen) {
			document.documentElement.requestFullscreen?.();
		} else {
			document.exitFullscreen?.();
		}
		setIsFullscreen(!isFullscreen);
	};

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
						<Badge variant="outline">IELTS Writing Review</Badge>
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

			{/* Main content - use shared component in student mode (read-only) */}
			<div className="flex-1 overflow-hidden min-h-0">
				<IELTSWritingReview
					sections={sections}
					studentAnswersMap={studentAnswersMap}
					studentHomework={studentHomework}
					isTeacherMode={false}
				/>
			</div>
		</Card>
	);
}
