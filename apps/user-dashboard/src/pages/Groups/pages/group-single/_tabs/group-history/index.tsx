import { useGroupControllerGetHistoryOfGroup } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import { getDefaultDateRange } from '@esm-front/shared/utils';
import {
	Button,
	DataTable,
	Pagination,
	RangePickerWithPresets,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { GroupHistory as GroupHistoryType } from '@esm-front/shared/types';
import { format } from 'date-fns';
import { KanbanSquareDashed } from 'lucide-react';
import { parseAsString, useQueryStates } from 'nuqs';
import { Fragment, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { HistoryHeader } from './_components/history-header';
import { useGenerateGroupHistoryColumns } from './_hooks/use-group-history-cols';

export default function GroupHistory() {
	const { id } = useParams<{ id: string }>() as { id: string };
	const { page, take } = usePagination();
	const { t } = useTranslation();

	const defaultRange = useMemo(() => {
		const { from_date, to_date } = getDefaultDateRange();
		return {
			from: from_date,
			to: to_date,
			fromStr: format(from_date, 'yyyy-MM-dd'),
			toStr: format(to_date, 'yyyy-MM-dd'),
		};
	}, []);

	const [dateParams] = useQueryStates({
		from_date: parseAsString.withDefault(defaultRange.fromStr),
		to_date: parseAsString.withDefault(defaultRange.toStr),
	});

	const { data: history, isLoading } = useGroupControllerGetHistoryOfGroup<
		APIResponse<GroupHistoryType> & { previous_record?: GroupHistoryType }
	>(
		id,
		{
			page,
			take,
			...(dateParams.from_date && { from_date: dateParams.from_date }),
			...(dateParams.to_date && { to_date: dateParams.to_date }),
		},
		{
			query: {
				queryKey: ['group-history', { id, page, take, ...dateParams }],
				enabled: !!id,
			},
		},
	);

	const columns = useGenerateGroupHistoryColumns({
		data: history?.data || [],
		previousRecord: history?.previous_record ?? null,
	});

	return (
		<Fragment>
			<HistoryHeader total={history?.meta?.total ?? 0}>
				<RangePickerWithPresets
					className="w-full sm:max-w-xs"
					initialDateFrom={defaultRange.from}
					initialDateTo={defaultRange.to}
					resetToDefaultRange
				/>
			</HistoryHeader>
			<DataTable
				empty={{
					subtitle: t('Guruh tarixi mavjud emas'),
					title: t("Guruhda hali hech qanday o'zgarishlar mavjud emas"),
					icon: (
						<Button
							variant="outline"
							size="icon"
							className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
						>
							<KanbanSquareDashed className="h-6 w-6" />
						</Button>
					),
				}}
				columns={columns}
				data={history?.data || []}
				isLoading={isLoading}
			/>
			<Pagination total={history?.meta?.total ?? 0} />
		</Fragment>
	);
}
