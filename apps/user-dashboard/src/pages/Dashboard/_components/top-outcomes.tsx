import { useTransactionControllerGetTransaction } from '@esm-front/shared';
import { useTranslationHook } from '@esm-front/shared/hooks';
import { FlexibleDateRangePicker, Skeleton } from '@esm-front/shared-ui';
import type {
	APIResponse,
	CashType,
	Transactions,
} from '@esm-front/shared/types';
import {
	formatNumberWithSpace,
	getDefaultDateRange,
} from '@esm-front/shared/utils';
import { Banknote, TrendingDown } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../store/useUserDataStore';
import { CashDeskGraphFilter } from './cash-register-filter';

interface RecentTopOutcomesProps {
	cashRegisters: CashType[];
	isLoadingCashRegisters: boolean;
}

const LIST_LIMIT = 8;

export function RecentTopOutcomes({
	cashRegisters,
	isLoadingCashRegisters,
}: RecentTopOutcomesProps) {
	const { t } = useTranslation();
	const { translate } = useTranslationHook();
	const { userData } = useUserStore();

	const [selectedCashRegister, setSelectedCashRegister] = useState<
		string | null
	>(null);

	const { from_date, to_date } = getDefaultDateRange();
	const [dateRange, setDateRange] = useState<DateRange>({
		from: from_date,
		to: to_date,
	});

	const params = useMemo(
		() => ({
			branch_id: userData?.active_branch_id as string,
			page: '0',
			take: '30',
			pageable: true,
			from_date: dateRange.from?.toISOString() ?? '',
			to_date: dateRange.to?.toISOString() ?? '',
			cash_register_id: selectedCashRegister ?? undefined,
		}),
		[
			userData?.active_branch_id,
			selectedCashRegister,
			dateRange.from,
			dateRange.to,
		],
	);

	const { data, isLoading } = useTransactionControllerGetTransaction<
		APIResponse<Transactions>
	>(params, {
		query: {
			queryKey: ['dashboard-recent-outcomes', params],
			enabled: !!userData?.active_branch_id && !!dateRange.from && !!dateRange.to,
		},
	});

	const outcomes = useMemo(() => {
		const all = data?.data ?? [];
		return all
			.filter((tx) => tx.transaction_category?.type === 'OUTCOME')
			.slice(0, LIST_LIMIT);
	}, [data?.data]);

	return (
		<div className="fin-card flex h-full flex-col p-5">
			<div>
				<span className="fd-eyebrow">{t('Xarajatlar')}</span>
				<h3 className="fd-title mt-1 text-lg font-semibold">
					{t('Eng yuqori xarajatlar')}
				</h3>
				<div className="mt-3 grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-2">
					<FlexibleDateRangePicker
						className="w-full"
						range={dateRange}
						onChange={setDateRange}
						placeholderText={t('Sanani tanlang')}
					/>
					<div className="min-w-0 [&>div]:!max-w-none">
						<CashDeskGraphFilter
							setSelectedCashRegisterId={setSelectedCashRegister}
							cashRegisters={cashRegisters}
							isLoadingCashRegisters={isLoadingCashRegisters}
							type="FILTER_SELECT"
						/>
					</div>
				</div>
			</div>

			{isLoading ? (
				<div className="mt-5 flex flex-col gap-2">
					<Skeleton className="h-12 w-full rounded-lg" />
					<Skeleton className="h-12 w-full rounded-lg" />
					<Skeleton className="h-12 w-full rounded-lg" />
				</div>
			) : outcomes.length ? (
				<ul className="mt-5 flex max-h-96 flex-col gap-1.5 overflow-y-auto pr-1">
					{outcomes.map((tx) => (
						<li
							key={tx.id}
							className="fd-row group flex items-center justify-between gap-3 rounded-lg px-3 py-3 transition"
						>
							<div className="flex min-w-0 items-center gap-3">
								<span
									className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md"
									style={{
										background: 'rgba(244, 63, 94, 0.10)',
										border: '1px solid rgba(244, 63, 94, 0.20)',
										color: '#E11D48',
									}}
								>
									<TrendingDown className="h-3.5 w-3.5" strokeWidth={2} />
								</span>
								<div className="min-w-0 flex-1">
									<p className="fd-text truncate text-sm font-medium">
										{tx.transaction_type
											? translate(tx.transaction_type, 'name')
											: t('Tranzaksiya')}
									</p>
									{tx.transaction_category && (
										<p className="fd-text-muted truncate text-[11px]">
											{translate(tx.transaction_category, 'name')}
										</p>
									)}
								</div>
							</div>
							<span className="fin-num fd-title shrink-0 text-sm font-semibold">
								{formatNumberWithSpace(tx.amount)}
								<span className="fd-text-muted ml-1 text-[10px] font-medium">
									{t("so'm")}
								</span>
							</span>
						</li>
					))}
				</ul>
			) : (
				<NotRecentTopOutcomes />
			)}
		</div>
	);
}

function NotRecentTopOutcomes() {
	const { t } = useTranslation();
	return (
		<div
			className="mt-6 flex flex-1 flex-col items-center justify-center rounded-xl py-10 text-center"
			style={{
				border: '1px dashed var(--fd-border)',
				background: 'var(--fd-surface-2)',
			}}
		>
			<div
				className="flex h-14 w-14 items-center justify-center rounded-full"
				style={{
					border: '1px solid var(--fd-border)',
					background: 'var(--fd-surface-elev)',
				}}
			>
				<Banknote className="fd-text-muted h-6 w-6" strokeWidth={1.5} />
			</div>
			<p className="fd-text-soft mt-4 text-sm font-medium">
				{t('Hech qanday tranzaksiya mavjud emas')}
			</p>
			<p className="fd-text-muted mt-1 max-w-xs text-xs">
				{t(
					"Ushbu filialda hali hech qanday tranzaksiya bo'lmagan ko'proq malumot uchun hamyon yoki filialni o'zgatirishingiz mumkun",
				)}
			</p>
		</div>
	);
}
