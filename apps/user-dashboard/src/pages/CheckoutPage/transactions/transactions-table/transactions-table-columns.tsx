import {
	useTranslationHook,
	useLocale,
	usePagination,
} from '@esm-front/shared/hooks';
import {
	Badge,
	DataTableColumnHeader,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import { MinusIcon } from 'lucide-react';
import type { Transactions } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatCurrency,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { useTranslation } from 'react-i18next';
import { getDirection } from './helpers';
import { TransactionHoverCard } from './transaction-hover-card';

export function transactionsDataTableCols() {
	const { t } = useTranslation();
	const { translate } = useTranslationHook();
	const { take, page } = usePagination();
	const { currentLocalDateStringLang } = useLocale();

	const columns: ExtendedColumnDef<Transactions, string[]>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 30,
			cell: ({ row }) =>
				calculatePaginatedRowIndex({ rowIndex: row?.index, take, page }),
		},
		{
			accessorKey: 'transaction_type',
			header: t('Tranzaksiya turi'),
			cellId: '1',
			cell: ({ row }) => {
				const { iconClass, labelKey } = getDirection(row.original);
				const name = translate(row?.original?.transaction_type, 'name');
				return (
					<div className="flex items-center gap-2">
						<span
							className={`h-1.5 w-1.5 rounded-full ${iconClass.replace('text-', 'bg-')}`}
							title={t(labelKey)}
						/>
						{name ? (
							<EllipsesText name={name} side="bottom" align="start" />
						) : (
							<MinusIcon className="h-4 w-4 text-muted-foreground" />
						)}
					</div>
				);
			},
		},
		{
			accessorKey: 'amount',
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title={t('Miqdori')} />
			),
			cellId: '2',
			cell: ({ row }) => {
				const { amountClass } = getDirection(row.original);
				const allocCount = row.original?.allocations?.length ?? 0;
				return (
					<div className="flex items-center gap-2">
						<span className={amountClass}>
							{formatCurrency(
								row.original?.amount,
								currentLocalDateStringLang,
								'UZS',
								0,
							)}
						</span>
						{allocCount > 1 && (
							<Badge
								variant="outline"
								className="h-5 border-primary/30 bg-primary/5 px-1.5 text-[10px] font-medium text-primary"
								title={t('Bir nechta guruh')}
							>
								{t('guruh')} · {allocCount}
							</Badge>
						)}
					</div>
				);
			},
		},
		{
			accessorKey: 'created_at',
			header: t('Sana'),
			cellId: '3',
			cell: ({ row }) => (
				<span className="text-sm text-muted-foreground tabular-nums">
					{formatDateLocal(row?.original?.created_at)}
				</span>
			),
		},
		{
			accessorKey: 'cash_register',
			header: t('Kassa'),
			cellId: '4',
			cell: ({ row }) => <span>{row?.original?.cash_register?.name}</span>,
		},
		{
			accessorKey: 'payment_method',
			header: t("Tu'lov turi"),
			cellId: '5',
			cell: ({ row }) => (
				<Badge className="!bg-green-500 dark:!bg-green-500 text-white">
					{translate(row?.original?.payment_method, 'name')}
				</Badge>
			),
		},
		{
			accessorKey: 'actions',
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			cellId: '6',
			fixed: 'right',
			cell: ({ row }) => (
				<div className="flex items-center justify-center">
					<TransactionHoverCard transaction={row.original} />
				</div>
			),
		},
	];

	return { columns };
}
