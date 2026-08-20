import { parseAsString, useQueryState } from 'nuqs';

const usePagination = () => {
	const [page, setPageState] = useQueryState('page', parseAsString.withDefault('0'));
	const [take, setTakeState] = useQueryState('take', parseAsString.withDefault('10'));

	const setPage = (value: string) => setPageState(value);

	const setRowsPerPage = (value: string) => {
		setTakeState(value);
		setPageState('0');
	};

	return {
		page,
		take,
		setPage,
		setRowsPerPage,
	};
};

export { usePagination };
