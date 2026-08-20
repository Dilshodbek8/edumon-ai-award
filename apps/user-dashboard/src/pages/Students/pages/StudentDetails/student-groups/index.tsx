import { useStudentAndGroupControllerGetStudentGroups } from '@esm-front/shared';
import { EmptyPlaceholder, Label, Switch, Wrapper } from '@esm-front/shared-ui';
import type { StudentOfGroup } from '@esm-front/shared/types';
import { isDataUndefinedOrEmptyArray } from '@esm-front/shared/utils';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { UsersIcon } from 'lucide-react';
import { parseAsBoolean, useQueryState } from 'nuqs';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { StudentTabHeader } from '../_components/student-tab-header';
import { StudentGroupCard } from './_components/student-group-card';
import { StudentGroupCardSkeleton } from './_components/student-group-card-skeleton';

const SKELETON_COUNT = 6;

export default function StudentGroups() {
	const params = useParams<{ id: string }>();
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const [includeLeft, setIncludeLeft] = useQueryState(
		'include_left',
		parseAsBoolean.withDefault(false),
	);

	const { data: studentStudyGroups, isLoading: groupOfStudentLoading } =
		useStudentAndGroupControllerGetStudentGroups<Array<StudentOfGroup>>(
			{
				branch_id: userData?.active_branch_id as string,
				is_populated: true,
				student_id: params?.id!,
				include_left: includeLeft,
			},
			{
				query: {
					enabled: !!userData?.active_branch_id && !!params?.id,
					queryKey: [
						'group-of-student',
						{
							branch_id: userData?.active_branch_id as string,
							is_populated: true,
							student_id: params?.id!,
							include_left: includeLeft,
						},
					],
				},
			},
		);

	return (
		<Wrapper className="px-0">
			<StudentTabHeader
				title={t("Talaba guruhlari ro'yxati")}
				count={studentStudyGroups?.length}
				countLabel={t('guruh')}
				filters={
					<div className="flex items-center gap-2">
						<Switch
							id="student-groups-include-left"
							checked={includeLeft}
							onCheckedChange={setIncludeLeft}
						/>
						<Label
							htmlFor="student-groups-include-left"
							className="cursor-pointer select-none text-sm"
						>
							{t('Arxivlangan kurslar')}
						</Label>
					</div>
				}
			/>
			{groupOfStudentLoading ? (
				<div className="grid grid-cols-1 gap-4 w-full sm:grid-cols-2 md:grid-cols-3">
					{Array.from({ length: SKELETON_COUNT }).map((_, index) => (
						<StudentGroupCardSkeleton key={index} index={index} />
					))}
				</div>
			) : isDataUndefinedOrEmptyArray(studentStudyGroups) ? (
				<EmptyPlaceholder>
					<EmptyPlaceholder.Icon icon={<UsersIcon className="h-8 w-8" />} />
					<EmptyPlaceholder.Title>
						{t("Talabaning guruhlar ro'yhati mavjud emas")}
					</EmptyPlaceholder.Title>
					<EmptyPlaceholder.Description>
						{t('Ushbu tabalada hali hech qanday guruh mavjud emas')}
					</EmptyPlaceholder.Description>
				</EmptyPlaceholder>
			) : (
				<div className="grid grid-cols-1 gap-4 w-full sm:grid-cols-2 md:grid-cols-3">
					{studentStudyGroups?.map((item) => (
						<StudentGroupCard key={item.id} item={item} />
					))}
				</div>
			)}
		</Wrapper>
	);
}
