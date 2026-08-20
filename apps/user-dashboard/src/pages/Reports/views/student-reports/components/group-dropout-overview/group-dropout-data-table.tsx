import { Badge, DataTable, type ExtendedColumnDef } from '@esm-front/shared-ui';
import type { GroupEnrollmentStatistics } from '@esm-front/shared/types';
import { useTranslation } from 'react-i18next';

interface GroupDropoutDataTableProps {
	data: GroupEnrollmentStatistics[];
}

export default function GroupDropoutDataTable({
	data,
}: GroupDropoutDataTableProps) {
	const { t } = useTranslation();
	const columns: ExtendedColumnDef<GroupEnrollmentStatistics, string>[] = [
		{
			accessorKey: 'group_info.name',
			header: t('Group info'),
			cell: ({ row }) => {
				return <p>{row.original.group_info.name}</p>;
			},
			cellId: '0',
			width: 200,
			fixed: 'left',
		},
		{
			accessorKey: 'total_dropouts',
			header: t('Total dropouts'),
			cell: ({ row }) => {
				return <p>{row.original.total_dropouts}</p>;
			},
			cellId: '1',
			width: 100,
		},
		{
			accessorKey: 'left_after_trial',
			header: t('Sinov darsidan keyin ketgan'),
			cell: ({ row }) => {
				return <p>{row.original.left_after_trial}</p>;
			},
			cellId: '2',
			width: 100,
		},
		{
			accessorKey: 'left_active_course',
			header: t('Faol kursdan ketgan'),
			cell: ({ row }) => {
				return <p>{row.original.left_active_course}</p>;
			},
			cellId: '3',
			width: 100,
		},
		{
			accessorKey: 'enrollment_stats.dropout_rate',
			header: t('Dropout rate'),
			cell: ({ row }) => {
				return (
					<Badge variant="destructive">
						{row.original.enrollment_stats.dropout_rate}%
					</Badge>
				);
			},
			cellId: '4',
			width: 100,
		},
		{
			accessorKey: 'dropout_timing',
			header: t('Timming pattern'),
			cell: ({ row }) => {
				return (
					<div className="text-xs text-gray-600">
						<div>
							{t('First week')}: {row?.original.dropout_timing.within_first_week}
						</div>
						<div>
							{t('First month')}: {row?.original.dropout_timing.within_first_month}
						</div>
						<div>
							{t('After month')}: {row?.original.dropout_timing.after_first_month}
						</div>
					</div>
				);
			},
			cellId: '5',
			width: 100,
		},
	];
	return (
		<DataTable
			columns={columns}
			data={data ? data : []}
			empty={{
				title: t(''),
				subtitle: t(''),
			}}
		/>
	);
}
