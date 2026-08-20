import { parseAsString, useQueryState } from 'nuqs';
import { useProductRequestControllerGetResource } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import { Pagination } from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { ProductRequestStatusEnum } from '@esm-front/shared/enum';
import type { TRequest } from '@esm-front/shared/types';
import { getDefaultDateRange } from '@esm-front/shared/utils';
import useUserStore from '../../../../store/useUserDataStore';
import { RequestsHeader } from './components/header';
import { RequestsTable } from './components/requests-table';
import { useMarketRequestsColumns } from './components/requests-table/columns';
const Requests = () => {
	const [fromDate] = useQueryState('from_date', parseAsString);
	const [toDate] = useQueryState('to_date', parseAsString);
	const [filterType] = useQueryState('filter_type', parseAsString);
	const [productId] = useQueryState('product_id', parseAsString);

	const { userData } = useUserStore();

	// Pagination
	const { take, page } = usePagination();

	const { from_date: defaultFromDate, to_date: defaultToDate } =
		getDefaultDateRange();

	// Query Params

	// Get requests payload
	const params = {
		from_date: fromDate ? fromDate : defaultFromDate?.toISOString(),
		to_date: toDate ? toDate : defaultToDate?.toISOString(),
		branch_id: userData?.active_branch_id as string,
		page,
		take,
		status: filterType as ProductRequestStatusEnum,
		product_id: productId ? productId : undefined,
	};

	const { data, isLoading } = useProductRequestControllerGetResource<
		APIResponse<TRequest>
	>(params, {
		query: {
			queryKey: ['product-request', params],
			enabled: !!userData?.active_branch_id,
		},
	});

	// Columns
	const { columns } = useMarketRequestsColumns();

	return (
		<div>
			<RequestsHeader total={data?.meta?.total!} />
			<RequestsTable data={data?.data!} isLoading={isLoading} columns={columns} />
			<Pagination total={data?.meta?.total!} />
		</div>
	);
};

export default Requests;
