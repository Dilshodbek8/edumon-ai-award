import {
	useKanbanControllerGetSingleBoard,
	useOrgStaffControllerGetOrgStaff,
} from '@esm-front/shared';
import { DynamicBreadcrumbs, FullScreenLoader } from '@esm-front/shared-ui';
import type { BoardType, StaffType } from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import useUserStore from '../../../store/useUserDataStore';
import BoardContent from './components/board-content';
import BoardLayout from './components/layout';
import { parseAsString, useQueryState } from 'nuqs';
import useBoardStore from './store/useBoardData';
import useMembersStore from './store/useMembersData';

const Board = () => {
	const { t } = useTranslation();
	const params = useParams<{ kanbanId: string }>() as { kanbanId: string };

	const { setBoardData } = useBoardStore();
	const { setMembersData } = useMembersStore();
	const { userData } = useUserStore();

	const [selectedMembers] = useQueryState('members', parseAsString);

	const {
		data: board,
		isLoading,
		isPlaceholderData,
	} = useKanbanControllerGetSingleBoard<BoardType>(
		params?.kanbanId!,
		{
			members: selectedMembers ? JSON.parse(selectedMembers) : [],
		},
		{
			query: {
				enabled: !!params?.kanbanId,
				queryKey: [
					'kanban/board',
					{ kanbanId: params?.kanbanId, members: selectedMembers },
				],
				placeholderData: (previousData) => previousData,
			},
		},
	);

	const staffQueryParams = {
		page: PAGE_START,
		take: TAKE_DATA_LIMIT,
		branch_id: userData?.active_branch_id,
		org_id: userData?.active_org_id,
	};

	const { data: orgStaff } = useOrgStaffControllerGetOrgStaff<Array<StaffType>>(
		staffQueryParams,
		{
			query: {
				enabled: !!userData?.active_branch_id,
				queryKey: ['org-staff', staffQueryParams],
			},
		},
	);

	useEffect(() => {
		if (board) {
			setBoardData(board);
		}
	}, [board]);

	useEffect(() => {
		if (orgStaff) {
			setMembersData(orgStaff);
		}
	}, [orgStaff]);

	if (isLoading || !board) {
		return <FullScreenLoader />;
	}

	return (
		<div className="flex flex-col flex-1 min-h-0 overflow-hidden">
			<div className="m-4 flex-shrink-0">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Kanban doskasi'),
							link: '/kanban',
						},
						{
							title: board?.title!,
							link: window.location?.pathname,
						},
					]}
				/>
			</div>
			<div className="relative flex-1 min-h-0">
				<div className="absolute inset-0">
					<BoardLayout board={board as BoardType}>
						<BoardContent board={board as BoardType} />
					</BoardLayout>
				</div>
			</div>
		</div>
	);
};

export default Board;
