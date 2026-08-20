import {
	useTranslationHook,
	useLocale,
	usePagination,
} from '@esm-front/shared/hooks';
import { Badge, type ExtendedColumnDef } from '@esm-front/shared-ui';
import type { Transactions } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatCurrency,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { useTranslation } from 'react-i18next';
import { CheckTransactionCategory } from '../check-payment-type';

export function studentPaymentColumns() {
	const { t } = useTranslation();

	const { take, page } = usePagination();
	const { currentLocalDateStringLang } = useLocale();
	const { translate } = useTranslationHook();

	const columns: ExtendedColumnDef<Transactions, string[]>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 30,
			cell: ({ row }) => {
				return calculatePaginatedRowIndex({
					rowIndex: row?.index,
					take,
					page,
				});
			},
		},
		{
			accessorKey: 'group',
			header: t('Guruh'),
			cellId: '1',
			width: 300,
			cell: ({ row }) => {
				const { group, allocations } = row.original;
				if (group?.name) return <p>{group.name}</p>;
				if (!allocations?.length) return null;
				return (
					<div className="flex flex-col gap-0.5">
						{allocations.map((allocation) => (
							<p key={allocation.id}>
								{allocation.group?.name}
								{allocations.length > 1 &&
									` — ${formatCurrency(
										allocation.amount,
										currentLocalDateStringLang,
										'UZS',
										0,
									)}`}
							</p>
						))}
					</div>
				);
			},
		},
		{
			accessorKey: 'created_at',
			header: t('Sana'),
			cellId: '2',
			width: 150,
			cell: ({ row }) => {
				return <p>{formatDateLocal(row?.original?.created_at)}</p>;
			},
		},
		{
			accessorKey: 'payment_method',
			header: t("To'lov turi"),
			cellId: '3',
			width: 200,
			cell: ({ row }) => {
				return (
					<Badge className="bg-green-500 text-white">
						{translate(row?.original?.payment_method, 'name')}
					</Badge>
				);
			},
		},
		{
			accessorKey: 'amount',
			header: t('Summa'),
			cellId: '4',
			width: 200,
			cell: ({ row }) => {
				return (
					<CheckTransactionCategory
						transaction_category={row?.original?.transaction_category!}
						amount={formatCurrency(
							row?.original?.amount,
							currentLocalDateStringLang,
							'UZS',
							0,
						)}
					/>
				);
			},
		},
	];

	return {
		columns,
	};
}
