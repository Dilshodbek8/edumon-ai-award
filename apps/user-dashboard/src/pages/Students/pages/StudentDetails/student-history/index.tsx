import { useStudentAndGroupControllerGetStudentGroupHistory } from '@esm-front/shared';
import { EmptyPlaceholder, FullScreenLoader } from '@esm-front/shared-ui';
import type { StudentGroupHistoryType } from '@esm-front/shared/types';
import { HistoryIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { RenderTimelineContent } from './_components/render-timline-content';
import { Timeline } from './_components/time-line';

export default function StudentHistory() {
	const { t } = useTranslation();
	const params = useParams<{ id: string }>();

	const { data: timelineData, isLoading } =
		useStudentAndGroupControllerGetStudentGroupHistory<
			Array<StudentGroupHistoryType>
		>(
			{
				student_id: params?.id as string,
			},
			{
				query: {
					queryKey: ['student/group-history', { student_id: params?.id }],
					enabled: !!params?.id,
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
			<EmptyPlaceholder>
				<EmptyPlaceholder.Icon icon={<HistoryIcon className="h-8 w-8" />} />
				<EmptyPlaceholder.Title>
					{t('Talabaning tarixi mavjud emas')}
				</EmptyPlaceholder.Title>
				<EmptyPlaceholder.Description>
					{t('Talabaning tarixi topilmadi')}
				</EmptyPlaceholder.Description>
			</EmptyPlaceholder>
		);
	}

	return <Timeline data={timelineResult} />;
}
