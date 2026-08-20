import {
	getEnvironmentVariable,
	streamSse,
	useOrgStaffControllerGetOrgStaff,
} from '@esm-front/shared';
import { PermissionAction, PermissionType } from '@esm-front/shared/enum';
import type { LeadColumnType, StaffType } from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { useEffect } from 'react';
import useUserStore from '../../store/useUserDataStore';
import Board from './components/board-content';
import { SkeletonBoard } from './components/board-loading-views';
import EntityLayout from './components/layout';
import useLastArchivedLeadId from './components/store/useLastArchivedLeadId';
import useLeadBoardData from './components/store/useLeadBoardData';
import useLeaderboardRefresh from './components/store/useLeaderboardRefresh';
import useStaffsData from './components/store/useStaffsData';

export default function LeadBoard() {
	const { userData } = useUserStore();
	const { lastArchivedLeadId } = useLastArchivedLeadId();

	const { setStaffs } = useStaffsData();
	const { columns, setColumns } = useLeadBoardData();
	const { nonce: leaderboardRefreshNonce } = useLeaderboardRefresh();

	const staffQueryParams = {
		page: PAGE_START,
		take: TAKE_DATA_LIMIT,
		branch_id: userData?.active_branch_id,
		org_id: userData?.active_org_id,
		permission_type: PermissionType.LEAD_BOARD_LEAD,
		permission_action: PermissionAction.CREATE,
	};

	const { data: staff } = useOrgStaffControllerGetOrgStaff<Array<StaffType>>(
		staffQueryParams,
		{
			query: {
				enabled: !!userData?.active_branch_id,
				queryKey: ['org-staff', staffQueryParams],
			},
		},
	);

	useEffect(() => {
		if (!userData?.active_branch_id) return;
		const branchId = userData.active_branch_id;

		// SSE replaces the Socket.io join/listen. The stream pushes the current
		// leaderboard on connect, then live updates (create/move). Reconnecting
		// (branch change, archive, or import via the refresh nonce) re-fetches.
		const token = localStorage.getItem('token');
		const url = `${getEnvironmentVariable('BASE_URL')}/api/lead-board/${branchId}/stream`;

		const abort = streamSse<{ leadboard?: LeadColumnType[] }>(url, token, {
			onMessage: (data) => setColumns(data?.leadboard ?? []),
			onError: (error) => console.warn('Leaderboard SSE stream error', error),
		});

		return () => abort();
	}, [userData?.active_branch_id, lastArchivedLeadId, leaderboardRefreshNonce]);

	useEffect(() => {
		if (staff) {
			setStaffs(staff as StaffType[]);
		}
	}, [staff]);

	return <EntityLayout>{columns ? <Board /> : <SkeletonBoard />}</EntityLayout>;
}
