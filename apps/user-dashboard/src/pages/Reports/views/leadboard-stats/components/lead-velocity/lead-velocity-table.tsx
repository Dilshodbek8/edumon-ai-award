import type { LeadVelocityDto } from '@esm-front/shared';
import type { ExtendedColumnDef } from '@esm-front/shared-ui';
import { DataTable } from '@esm-front/shared-ui';
import { memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

const LeadVelocityTable = memo(
	({ formattedData }: { formattedData: Array<LeadVelocityDto> }) => {
		const { t } = useTranslation();

		const columns = useMemo<ExtendedColumnDef<LeadVelocityDto, any>[]>(
			() => [
				{
					accessorKey: 'period_label',
					header: t('Davr'),
					cell: ({ row }) => (
						<div className="text-sm font-medium text-gray-900 dark:text-white">
							{row.original.period_label}
						</div>
					),
					cellId: '0',
					width: 100,
				},
				{
					accessorKey: 'leads_created',
					header: t("Yangi qo'shilgan lidlar"),
					cell: ({ row }) => (
						<div className="text-sm font-semibold text-gray-900 dark:text-white">
							{row.original.leads_created}
						</div>
					),
					cellId: '1',
					width: 120,
				},
				{
					accessorKey: 'leads_converted',
					header: t('Talabaga aylangan lidlar'),
					cell: ({ row }) => (
						<div className="text-sm font-semibold text-gray-900 dark:text-white">
							{row.original.leads_converted}
						</div>
					),
					cellId: '2',
					width: 100,
				},
				{
					accessorKey: 'leads_dropped',
					header: t('Tark etgan lidlar'),
					cell: ({ row }) => (
						<div className="text-sm font-semibold text-gray-900 dark:text-white">
							{row.original.leads_dropped}
						</div>
					),
					cellId: '3',
					width: 100,
				},
				{
					accessorKey: 'conversion_rate',
					header: t('Konversiya darajasi'),
					cellId: '4',
					width: 100,
					cell: ({ row }) => {
						const item = row.original;
						// converted-in-period / created-in-period. When nothing was created
						// in the period the ratio is undefined — render "—" instead of a
						// misleading 0% that would hide conversions from earlier cohorts
						// landing in this period.
						const conversionRate =
							item.leads_created > 0
								? Number(
										(((item.leads_converted || 0) / item.leads_created) * 100).toFixed(1),
									)
								: null;

						const getConversionRateColor = (rate: number) => {
							if (rate > 20)
								return 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300';
							if (rate > 10)
								return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300';
							if (rate > 0)
								return 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300';
							return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
						};

						return (
							<span
								className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getConversionRateColor(conversionRate ?? 0)}`}
							>
								{conversionRate === null ? '—' : `${conversionRate}%`}
							</span>
						);
					},
				},
			],
			[t],
		);

		return (
			<DataTable
				empty={{
					title: t('Maʼlumotlar roʻyxati topilmadi'),
					subtitle: t("Bu davr uchun mijozlar o'sish tahlili mavjud emas"),
				}}
				columns={columns}
				data={formattedData || []}
			/>
		);
	},
);

LeadVelocityTable.displayName = 'LeadVelocityTable';

export default LeadVelocityTable;
