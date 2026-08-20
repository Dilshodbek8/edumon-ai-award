import { useStudentAndGroupControllerGetStudentGroupHistory } from '@esm-front/shared';
import { parseAsString, useQueryState } from 'nuqs';
import {
	DotPattern,
	EmptyPlaceholder,
	FullScreenLoader,
	cn,
} from '@esm-front/shared-ui';
import type { StudentGroupHistoryType } from '@esm-front/shared/types';
import { HistoryIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { RenderTimelineContent } from './_components/render-timline-content';
import { Timeline } from './_components/time-line';

export default function StudentGroupHistory() {
	const { t } = useTranslation();
	const params = useParams<{ id: string }>();
	const [student_id] = useQueryState('student_id', parseAsString);

	const { data: timelineData, isLoading } =
		useStudentAndGroupControllerGetStudentGroupHistory<
			Array<StudentGroupHistoryType>
		>(
			{
				student_id: student_id as string,
				group_id: params?.id as string,
			},
			{
				query: {
					queryKey: ['student/group-history', { student_id, group_id: params?.id }],
					enabled: !!params?.id && !!student_id,
				},
			},
		);

	const timelineResult =
		timelineData?.map((item) => ({
			date: item.created_at,
			content: <RenderTimelineContent key={item.id} item={item} />,
		})) || [];

	if (isLoading) return <FullScreenLoader />;

	if (timelineData?.length === 0) {
		return (
			<div>
				<EmptyPlaceholder className="border-none shadow-none">
					<EmptyPlaceholder.Icon icon={<HistoryIcon />} />
					<EmptyPlaceholder.Title>
						{t('Talabaning guruh tarixi mavjud emas')}
					</EmptyPlaceholder.Title>
					<EmptyPlaceholder.Description>
						{t('Talabaning guruh tarixi topilmadi')}
					</EmptyPlaceholder.Description>
				</EmptyPlaceholder>
			</div>
		);
	}

	return (
		<div className="overflow-y-auto">
			<DotPattern
				className={cn(
					'[mask-image:radial-gradient(350px_circle_at_center,white,transparent)]',
				)}
			/>

			<Timeline data={timelineResult} />
		</div>
	);
}
