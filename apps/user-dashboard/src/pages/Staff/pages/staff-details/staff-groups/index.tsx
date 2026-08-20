import { useStudentAndGroupControllerGetTeacherGroups } from '@esm-front/shared';
import { EmptyPlaceholder, FullScreenLoader } from '@esm-front/shared-ui';
import type { GroupTeacher } from '@esm-front/shared/types';
import { UserRoundMinus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import useUserStore from '../../../../../store/useUserDataStore';
import { StaffGroupCard } from './_components/staff-group-card';

export function StaffGroups() {
	const params = useParams<{ id: string }>();
	const { userData } = useUserStore();
	const { t } = useTranslation();

	const { data, isLoading } = useStudentAndGroupControllerGetTeacherGroups<
		Array<GroupTeacher>
	>({
		teacher_id: params.id!,
		branch_id: userData?.active_branch_id as string,
	});

	if (isLoading) return <FullScreenLoader />;

	if (data?.length === 0) {
		return (
			<EmptyPlaceholder>
				<EmptyPlaceholder.Icon icon={<UserRoundMinus />} />
				<EmptyPlaceholder.Title>
					{t("Xodim guruhlar ro'yxati mavjud emas")}
				</EmptyPlaceholder.Title>
				<EmptyPlaceholder.Description>
					{t('Ushbu xodimda hali hech qanday guruh mavjud emas')}
				</EmptyPlaceholder.Description>
			</EmptyPlaceholder>
		);
	}

	return (
		<div className="grid grid-cols-1 gap-3 md:grid-cols-3">
			{data?.map((group) => (
				<StaffGroupCard key={group?.id} item={group} />
			))}
		</div>
	);
}
