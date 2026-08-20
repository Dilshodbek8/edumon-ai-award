import type {
	GeneralStatCountObject,
	GeneralStatTypeTransactionsRes,
	MonthlyStat,
} from '@esm-front/shared/types';

export const mapDataToChart = (data: MonthlyStat[]) => {
	if (!data) return [];

	const allStatuses = new Set(
		data?.flatMap(({ stat }) => stat?.map(({ status }) => status)),
	);

	const formattetChartData = data?.map(({ month, stat }) => {
		const mappedEntry: Record<string, number | string> = { month };

		allStatuses?.forEach((status) => {
			mappedEntry[status] = 0;
		});

		stat?.forEach(({ status, count }) => {
			mappedEntry[status] = count;
		});

		return mappedEntry;
	});

	return formattetChartData;
};

export function getStatActualTotal(
	count: string | GeneralStatCountObject | null | undefined,
): number {
	// If count is null, undefined, or an empty string, return 0
	if (!count || count === null || count === undefined || count === '') return 0;

	if (typeof count === 'string') {
		return Number.parseInt(count, 10) || 0;
	}

	return count.total_active_count || 0;
}

export function parseStatCountObject(
	statCount: string | GeneralStatCountObject,
): GeneralStatCountObject {
	return !statCount
		? { count_by_status: {}, total_active_count: 0 }
		: typeof statCount === 'string'
			? JSON.parse(statCount)
			: statCount;
}

export const mapDataToChartTransactions = (
	data: GeneralStatTypeTransactionsRes[],
) => {
	if (!data) return [];

	return data?.map((entry) => {
		const mappedEntry = { month: entry?.month };
		entry?.stat?.forEach((stat) => {
			mappedEntry[stat?.type as keyof typeof mappedEntry] = stat?.amount;
		});
		return mappedEntry;
	});
};
