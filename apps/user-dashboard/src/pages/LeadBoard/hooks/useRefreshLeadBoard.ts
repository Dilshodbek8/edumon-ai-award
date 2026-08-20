import {
	handleApiError,
	useLeadBoardControllerGetFilteredLeadBoardInfo,
} from '@esm-front/shared';
import type { LeadColumnType } from '@esm-front/shared/types';
import { useCallback } from 'react';
import { queryClient } from '../../../main';
import useUserStore from '../../../store/useUserDataStore';
import useLeadBoardData from '../components/store/useLeadBoardData';

export default function useRefreshLeadBoard() {
	const leadBoardFilter = useLeadBoardControllerGetFilteredLeadBoardInfo();
	const { setColumns } = useLeadBoardData();
	const { userData } = useUserStore();

	const refresh = useCallback(
		(callbacks?: { onSuccess?: () => void }) => {
			return leadBoardFilter.mutateAsync(
				{
					// @ts-expect-error TODO: backend API params should be optional for board refresh
					data: {
						branch_id: userData?.active_branch_id as string,
						dynamic_field_filters: [],
					},
				},
				{
					onSuccess: (res) => {
						const columns = res as unknown as {
							data: Array<LeadColumnType>;
						};
						setColumns(columns?.data);
						queryClient.invalidateQueries({ queryKey: ['lead-board'] });
						callbacks?.onSuccess?.();
					},
					onError: (error) => handleApiError(error),
				},
			);
		},
		[userData?.active_branch_id],
	);

	return refresh;
}
