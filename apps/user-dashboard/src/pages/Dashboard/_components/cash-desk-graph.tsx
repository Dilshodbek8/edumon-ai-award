import { useStatisticsControllerGetStatisticsTransactionsDashboard } from '@esm-front/shared';
import type {
	APIResponse,
	CashType,
	GeneralStatTypeTransactionsRes,
} from '@esm-front/shared/types';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../store/useUserDataStore';
import { CashDeskGraphFilter } from './cash-register-filter';
import CashDeskGraphTransactionsChart from './cashDeskGraphChart';
import { CashDeskGraphStatus } from './cashDeskGraphStatus';
import { RecentTopOutcomes } from './top-outcomes';

interface CashDeskViewProps {
	isLoadingCashRegisters: boolean;
	cash_registers: CashType[];
}

export default function CashDeskView({
	cash_registers,
	isLoadingCashRegisters,
}: CashDeskViewProps) {
	const { userData } = useUserStore();
	const { t } = useTranslation();

	const [selectedCashRegister, setSelectedCashRegister] = useState<
		string | null
	>(null);

	const payload = {
		branch_ids: [userData?.active_branch_id as string],
		cash_register_id: selectedCashRegister!,
	};

	const { data: recent_transactions } =
		useStatisticsControllerGetStatisticsTransactionsDashboard<
			APIResponse<GeneralStatTypeTransactionsRes>
		>(payload, {
			query: {
				queryKey: ['transactions', payload],
				enabled: !!userData?.active_branch_id,
			},
		});

	return (
		<div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-5">
			<div className="fin-card flex h-full flex-col p-5 lg:col-span-3">
				<div className="flex items-start justify-between gap-3">
					<div>
						<span className="fd-eyebrow">{t('Tranzaksiyalar')}</span>
						<h3 className="fd-title mt-1 text-lg font-semibold">{t('Kassalar')}</h3>
					</div>
				</div>

				<div className="mt-4 space-y-4">
					<CashDeskGraphFilter
						setSelectedCashRegisterId={setSelectedCashRegister}
						type="FILTER_TAB"
						cashRegisters={cash_registers}
						isLoadingCashRegisters={isLoadingCashRegisters}
					/>
					<CashDeskGraphStatus />
					<CashDeskGraphTransactionsChart
						recent_transactions={recent_transactions?.data || []}
					/>
				</div>
			</div>
			<div className="h-full lg:col-span-2">
				<RecentTopOutcomes
					cashRegisters={cash_registers}
					isLoadingCashRegisters={isLoadingCashRegisters}
				/>
			</div>
		</div>
	);
}
