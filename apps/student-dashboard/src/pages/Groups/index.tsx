import { useStudentAndGroupControllerGetStudentGroups } from '@esm-front/shared';
import {
	DynamicBreadcrumbs,
	EmptyPlaceholder,
	Wrapper,
} from '@esm-front/shared-ui';
import type { StudentOfGroup } from '@esm-front/shared/types';
import { UserRoundMinus, UsersRoundIcon } from 'lucide-react';
import { parseAsBoolean, useQueryState } from 'nuqs';
import { useTranslation } from 'react-i18next';
import { useStudentStore } from '../../store/student-store';
import { GroupCard } from './_components/group-card';
import { GroupCardSkeleton } from './_components/group-card-skeleton';
import { GroupHeader } from './_components/group-header';

const SKELETON_COUNT = 6;

export default function StudentGroups() {
	const { t } = useTranslation();
	const { studentData } = useStudentStore();
	const [includeLeft, setIncludeLeft] = useQueryState(
		'include_left',
		parseAsBoolean.withDefault(false),
	);
	const { data, isLoading, error } =
		useStudentAndGroupControllerGetStudentGroups<Array<StudentOfGroup>>(
			{
				branch_id: studentData?.active_branch_id!,
				is_populated: false,
				student_id: studentData?.student_id!,
				include_left: includeLeft,
			},
			{
				query: {
					enabled: !!studentData?.active_branch_id && !!studentData?.student_id,
					queryKey: [
						'student-groups',
						{
							branch_id: studentData?.active_branch_id,
							student_id: studentData?.student_id,
							include_left: includeLeft,
						},
					],
				},
			},
		);

	if (error) {
		return (
			<Wrapper>
				<EmptyPlaceholder className="border-none shadow-none">
					<EmptyPlaceholder.Icon icon={<UserRoundMinus />} />
					<EmptyPlaceholder.Title>
						{t('Error retrieving groups')}
					</EmptyPlaceholder.Title>
				</EmptyPlaceholder>
			</Wrapper>
		);
	}

	return (
		<>
			<div className="mx-2 my-3 sm:m-4">
				<DynamicBreadcrumbs items={[{ title: t('Guruhlar'), link: '/groups' }]} />
			</div>
			<Wrapper className="shadow-xl p-2 sm:p-4 flex flex-col h-[calc(100vh-120px)]">
				<GroupHeader
					includeLeft={includeLeft}
					onIncludeLeftChange={setIncludeLeft}
				/>
				{isLoading ? (
					<div className="flex-1 overflow-auto mt-3 sm:mt-4">
						<div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3">
							{Array.from({ length: SKELETON_COUNT }).map((_, index) => (
								<GroupCardSkeleton key={index} index={index} />
							))}
						</div>
					</div>
				) : !data || data?.length === 0 ? (
					<EmptyPlaceholder>
						<EmptyPlaceholder.Icon icon={<UsersRoundIcon />} />
						<EmptyPlaceholder.Title>{t('Guruhlar topilmadi')}</EmptyPlaceholder.Title>
						<EmptyPlaceholder.Description>
							{t('Siz hali hech qanday guruhga qoʻshilmagansiz')}
						</EmptyPlaceholder.Description>
					</EmptyPlaceholder>
				) : (
					<div className="flex-1 overflow-auto mt-3 sm:mt-4">
						<div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3">
							{data?.map((group) => (
								<GroupCard key={group?.id} item={group} />
							))}
						</div>
					</div>
				)}
			</Wrapper>
		</>
	);
}
