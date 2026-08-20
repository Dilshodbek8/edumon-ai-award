import {
	handleApiError,
	useLeadBoardControllerGetFilteredLeadBoardInfo,
} from '@esm-front/shared';
import type { LeadColumnType } from '@esm-front/shared/types';
import { useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import useLeadBoardData from '../../../store/useLeadBoardData';

export const useLeadFilterActions = (
	FILTER_QUERY_PARAMS: Array<string> = [],
) => {
	const navigate = useNavigate();
	const location = useLocation();
	const queryClient = useQueryClient();
	const { setColumns } = useLeadBoardData();

	const leadBoardFilter = useLeadBoardControllerGetFilteredLeadBoardInfo();
	const isLoadingColumns = leadBoardFilter.isPending;

	const executeFilter = async (filterData: any) => {
		return leadBoardFilter.mutateAsync(
			{ data: filterData },
			{
				onSuccess: (res) => {
					const columns = res as unknown as { data: Array<LeadColumnType> };
					setColumns(columns?.data);
					queryClient.invalidateQueries({ queryKey: ['lead-board'] });
				},
				onError: (error) => handleApiError(error),
			},
		);
	};

	const clearQueryParams = () => {
		const searchParams = new URLSearchParams(location.search);
		for (const param of FILTER_QUERY_PARAMS) {
			searchParams.delete(param);
		}
		const remaining = searchParams.toString();
		navigate(
			remaining ? `${location.pathname}?${remaining}` : location.pathname,
			{ replace: true },
		);
	};

	return {
		executeFilter,
		clearQueryParams,
		isLoadingColumns,
	};
};
