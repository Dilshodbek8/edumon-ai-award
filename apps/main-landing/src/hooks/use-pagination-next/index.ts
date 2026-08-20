import { useRouteQuery } from '../use-query-hook-next';

const usePaginationNext = () => {
	const { addQueryParams, queryParams } = useRouteQuery();

	const page = Number(queryParams.page || 0);
	const take = Number(queryParams.take || 10);

	const setPage = (value: number) => addQueryParams({ page: value });

	const setRowsPerPage = (value: number) =>
		addQueryParams({ take: value, page: 0 });

	return {
		page,
		take,
		setPage,
		setRowsPerPage,
	};
};

export { usePaginationNext };
