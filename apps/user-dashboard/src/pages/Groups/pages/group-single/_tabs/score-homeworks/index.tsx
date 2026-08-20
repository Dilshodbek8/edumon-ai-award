import { Button, DataTable } from '@esm-front/shared-ui';
import { parseAsString, useQueryState } from 'nuqs';
import { KanbanSquareDashed, MousePointerClick } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { TimelineNavigator } from '../../_shared/components/timelineNavigator';
import useAttendanceDaysStore from '../../_shared/store/useAttendanceDaysStore';
import { HomeworkHeader } from './_components/homeworks-header';
import useHomeworkColumns from './_hooks/use-homework-cols';
import { ReviewSubmittedHomework } from './review-homework';

export default function ScoreStudentHomework() {
	const [reviewHomework] = useQueryState('reviewHomework', parseAsString);
	const review = reviewHomework;

	if (!review) return <ViewStudentHomework />;
	return <ReviewSubmittedHomework />;
}

function ViewStudentHomework() {
	const { t } = useTranslation();
	const { days } = useAttendanceDaysStore();

	const columns = useHomeworkColumns();

	const hasLectureDates =
		Object.keys(days?.formattedAttendanceDates || {}).length > 0;

	return (
		<>
			<TimelineNavigator />
			<HomeworkHeader />
			{hasLectureDates && (
				<div className="my-3 flex items-center gap-3 rounded-2xl border border-border/60 bg-primary/[0.04] px-5 py-3 shadow-sm dark:bg-primary/[0.07]">
					<div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-inset ring-primary/15">
						<MousePointerClick className="h-4 w-4" />
					</div>
					<p className="text-sm leading-snug text-muted-foreground">
						{t(
							"Talabalarning uy vazifalarini ko'rish uchun jadvaldagi sana ustiga bosing",
						)}
					</p>
				</div>
			)}
			<DataTable
				columns={columns}
				empty={{
					title: t("Siz hali hech qanday malumot qo'shmagansiz"),
					subtitle: t("Hech qanday ma'lumot qo'shilmagan"),
					icon: (
						<Button
							variant="outline"
							size="icon"
							className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
						>
							<KanbanSquareDashed className="h-6 w-6" />
						</Button>
					),
				}}
				data={days?.studentsAttendances || []}
			/>
		</>
	);
}
