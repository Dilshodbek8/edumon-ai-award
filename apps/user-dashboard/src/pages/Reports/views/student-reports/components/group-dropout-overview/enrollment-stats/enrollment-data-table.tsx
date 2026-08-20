import { DataTable, type ExtendedColumnDef } from '@esm-front/shared-ui';
import type { GroupEnrollmentStatistics } from '@esm-front/shared/types';
import { useTranslation } from 'react-i18next';

interface GroupEnrollmentDataTableProps {
	data: GroupEnrollmentStatistics[];
}

export default function GroupEnrollmentDataTable({
	data,
}: GroupEnrollmentDataTableProps) {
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
			accessorKey: 'total_enrollments',
			header: t("Jami ro'yxatdan o'tishlar"),
			cell: ({ row }) => {
				return <p>{row.original.total_enrollments}</p>;
			},
			cellId: '1',
			width: 100,
		},
		{
			accessorKey: 'trial_enrollments',
			header: t('Sinov darsiga yozilganlar'),
			cell: ({ row }) => {
				return <p>{row.original.trial_enrollments}</p>;
			},
			cellId: '2',
			width: 100,
		},
		{
			accessorKey: 'direct_enrollments',
			header: t("To'g'ridan-to'g'ri ro'yxatdan o'tgan o'quvchilar"),
			cell: ({ row }) => {
				return <p>{row.original.direct_enrollments}</p>;
			},
			cellId: '3',
			width: 100,
		},
		{
			accessorKey: 'trial_to_active_conversions',
			header: t('Conversions'),
			cell: ({ row }) => {
				return (
					<div className="text-xs text-gray-600">
						<div>{row.original.trial_to_active_conversions}</div>
					</div>
				);
			},
			cellId: '4',
			width: 100,
		},
		{
			accessorKey: 'trial_conversion_rate',
			header: t('Konversiya %'),
			cell: ({ row }) => {
				return (
					<div className="text-xs whitespace-nowrap">
						<span
							className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
								row.original.trial_conversion_rate > 50
									? 'bg-green-100 text-green-800'
									: row.original.trial_conversion_rate > 0
										? 'bg-yellow-100 text-yellow-800'
										: 'bg-gray-100 text-gray-800'
							}`}
						>
							{row.original.trial_conversion_rate.toFixed(1)}%
						</span>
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
