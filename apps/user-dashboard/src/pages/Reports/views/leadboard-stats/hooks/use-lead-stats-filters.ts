import { parseAsString, useQueryState } from 'nuqs';
import { useMemo } from 'react';
import useUserStore from '../../../../../store/useUserDataStore';

export type LeadStatsFilters = {
	branch_id: string;
	lead_source_id: string;
	manager_id: string;
	from_date: string;
	to_date: string;
};

export type LeadStatsFiltersOptional = {
	branch_id: string | undefined;
	lead_source_id: string | undefined;
	manager_id: string | undefined;
	from_date: string | undefined;
	to_date: string | undefined;
};

export function useLeadStatsFilters() {
	const [fromDate] = useQueryState('from_date', parseAsString);
	const [toDate] = useQueryState('to_date', parseAsString);
	const [leadSourceId] = useQueryState('lead_source_id', parseAsString);
	const [managerId] = useQueryState('manager_id', parseAsString);
	const { userData } = useUserStore();

	const branchId = userData?.active_branch_id;

	const params: LeadStatsFilters = {
		branch_id: branchId as string,
		lead_source_id: leadSourceId as string,
		manager_id: managerId as string,
		from_date: fromDate as string,
		to_date: toDate as string,
	};

	const keyParams: LeadStatsFiltersOptional = useMemo(
		() => ({
			branch_id: branchId,
			lead_source_id: leadSourceId ?? undefined,
			manager_id: managerId ?? undefined,
			from_date: fromDate ?? undefined,
			to_date: toDate ?? undefined,
		}),
		[branchId, leadSourceId, managerId, fromDate, toDate],
	);

	return {
		params,
		keyParams,
		enabled: !!branchId,
	};
}

export function leadStatsQueryKey(
	name: string,
	keyParams: LeadStatsFiltersOptional & Record<string, unknown>,
) {
	return [name, keyParams] as const;
}
