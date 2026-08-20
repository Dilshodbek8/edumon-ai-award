import { PermissionAction, PermissionType } from '@esm-front/shared';
import {
	Button,
	FilterToggleButton,
	SearchInputComponent,
} from '@esm-front/shared-ui';
import { Plus } from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import { type Dispatch, type SetStateAction, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import PermissionWrapper from '../../../components/permission-handler/permissionWrapper';
import { isDefaultGroupStatus } from '../constants';
import { GroupFilter } from './group-filter';

interface Props {
	readonly total: number;
	readonly setSearchTerm: Dispatch<SetStateAction<string | undefined>>;
}

export function GroupHeader({ total, setSearchTerm }: Props) {
	const { t } = useTranslation();
	const [teacherId] = useQueryState('teacher_id', parseAsString);
	const [groupStatusArr] = useQueryState('group_status_arr', parseAsString);
	const [tags] = useQueryState('tags', parseAsString);
	const [oddOrEven] = useQueryState('odd_or_even', parseAsString);
	const [courseId] = useQueryState('course_id', parseAsString);
	const [startedAt] = useQueryState('started_at', parseAsString);
	const [completedAt] = useQueryState('completed_at', parseAsString);
	const navigate = useNavigate();

	// Status only counts as "active" when the user has customized it away
	// from the default ACTIVE + PENDING selection.
	const isStatusCustomized = useMemo(
		() => !isDefaultGroupStatus(groupStatusArr),
		[groupStatusArr],
	);

	const activeFilterCount = useMemo(
		() =>
			[
				teacherId,
				isStatusCustomized,
				tags,
				oddOrEven,
				courseId,
				startedAt,
				completedAt,
			].filter(Boolean).length,
		[
			teacherId,
			isStatusCustomized,
			tags,
			oddOrEven,
			courseId,
			startedAt,
			completedAt,
		],
	);

	const [filterOpen, setFilterOpen] = useState(activeFilterCount > 0);

	return (
		<>
			<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
				<div className="flex items-center gap-2 flex-wrap">
					<h1 className="font-medium md:text-xl text-lg">
						{t("Guruhlar ro'yhati")}
					</h1>
					<span
						className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary lg:text-sm text-xs"
						aria-live="polite"
					>
						{total ? `${total} ${t('guruhlar')}` : `${t('Mavjud emas')}`}
					</span>
				</div>

				<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
					<SearchInputComponent
						onChange={(event) => {
							setSearchTerm(event.target.value);
						}}
						placeholder={t('Guruhni izlash')}
					/>
					<FilterToggleButton
						activeCount={activeFilterCount}
						onClick={() => setFilterOpen((prev) => !prev)}
					/>
					<PermissionWrapper
						action={PermissionAction.CREATE}
						type={PermissionType.GROUP}
					>
						<Button
							aria-label={t("Yangi guruh qo'shish")}
							onClick={() => navigate('/groups/create')}
							size="default"
							className="focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
						>
							<Plus className="h-5 w-5" />
							<span className="ml-1">{t("Guruh qo'shish")}</span>
						</Button>
					</PermissionWrapper>
				</div>
			</header>

			{filterOpen ? <GroupFilter filterOpen={filterOpen} /> : null}
		</>
	);
}
