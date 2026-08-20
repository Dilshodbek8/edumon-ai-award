import { useStudentHomeworkControllerGetStudentHomeworks } from '@esm-front/shared';
import { parseAsString, useQueryState } from 'nuqs';
import { Button, DynamicTooltip, EmptyPlaceholder } from '@esm-front/shared-ui';
import type { StudentGroupThemesHomeworkType } from '@esm-front/shared/types';
import { t } from 'i18next';
import { ArrowLeft, NotebookIcon } from 'lucide-react';
import { AssignmentCardSkeleton } from './_components/review-homework-skeleton';
import AssignmentStat from './_components/review-homework-stat';
import { ReviewSubmittedHomeworkCard } from './_components/reviewed-card';
import {
	calculateSubmittedHomeworks,
	processScores,
} from './utils/process-score';

export function ReviewSubmittedHomework() {
	const [reviewHomework, setReviewHomework] = useQueryState(
		'reviewHomework',
		parseAsString,
	);

	const { data, isLoading } = useStudentHomeworkControllerGetStudentHomeworks<
		Array<StudentGroupThemesHomeworkType>
	>(
		{
			student_attendance_date_id: reviewHomework!,
		},
		{
			query: {
				enabled: !!reviewHomework,
				queryKey: ['student-homework'],
			},
		},
	);

	if (isLoading)
		return (
			<div className="min-h-screen bg-gray-50 p-1 dark:bg-gray-800">
				{[...Array(4)].map((_, index) => (
					<AssignmentCardSkeleton key={index} />
				))}
			</div>
		);

	if (data?.length === 0)
		return (
			<EmptyPlaceholder>
				<EmptyPlaceholder.Icon icon={<NotebookIcon />} />
				<EmptyPlaceholder.Title className="lg:text-2xl text-lg">
					{t('Uyga vazifalar mavjud emas')}
				</EmptyPlaceholder.Title>
				<EmptyPlaceholder.Description className="lg:text-base text-sm">
					{t(
						"Ushbu talabaning uyga vazifalar ro'yhati topilmadi. Boshqa sanadagi uyga vazifalarini ko'rish uchun ortga qaytishingiz mumkin",
					)}
				</EmptyPlaceholder.Description>
				<EmptyPlaceholder.Btn onClick={() => setReviewHomework(null)}>
					{t("Yo'qlamaga qaytish")}
				</EmptyPlaceholder.Btn>
			</EmptyPlaceholder>
		);

	return (
		<div className="flex flex-col gap-2">
			<DynamicTooltip content={t('Orqaga qaytish')}>
				<Button
					size="icon"
					onClick={() => setReviewHomework(null)}
					variant="outline"
					className="h-10 w-10 rounded-full bg-secondary transition-all hover:scale-90 dark:bg-background"
				>
					<ArrowLeft className="h-5 w-5" />
				</Button>
			</DynamicTooltip>

			<div className="flex items-start gap-2 flex-col md:flex-row">
				<div className="w-full">
					{data?.map((item) => (
						<ReviewSubmittedHomeworkCard key={item.student.id} item={item} />
					))}
				</div>

				<AssignmentStat
					submitted={calculateSubmittedHomeworks(data || []) || 0}
					total={data?.reduce((acc, item) => acc + item.homeworks.length, 0) || 0}
					stats={processScores(data || [], t)}
				/>
			</div>
		</div>
	);
}
