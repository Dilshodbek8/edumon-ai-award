import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { EllipsesText, ReactSelect, Skeleton } from '@esm-front/shared-ui';
import type { CashType } from '@esm-front/shared/types';
import { type Dispatch, type SetStateAction, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
	cashRegisters: CashType[];
	isLoadingCashRegisters: boolean;
	type: 'FILTER_TAB' | 'FILTER_SELECT';
	setSelectedCashRegisterId: Dispatch<SetStateAction<string | null>>;
}

export function CashDeskGraphFilter({
	isLoadingCashRegisters,
	cashRegisters,
	type,
	setSelectedCashRegisterId,
}: Props) {
	if (type === 'FILTER_TAB') {
		return (
			<CashDeskGraphFilterTabView
				setSelectedCashRegisterId={setSelectedCashRegisterId}
				cashRegisters={cashRegisters}
				isLoadingCashRegisters={isLoadingCashRegisters}
			/>
		);
	}
	return (
		<CashDeskGraphFilterSelectView
			setSelectedCashRegisterId={setSelectedCashRegisterId}
			cashRegisters={cashRegisters}
			isLoadingCashRegisters={isLoadingCashRegisters}
		/>
	);
}

interface CashDeskGraphFilterTabViewProps {
	cashRegisters: CashType[];
	isLoadingCashRegisters: boolean;
	setSelectedCashRegisterId: Dispatch<SetStateAction<string | null>>;
}

function CashDeskGraphFilterTabView({
	cashRegisters,
	isLoadingCashRegisters,
	setSelectedCashRegisterId,
}: CashDeskGraphFilterTabViewProps) {
	const [activeTab, setActiveTab] = useState<CashType | null>(null);

	return (
		<div className="flex items-center gap-2 overflow-x-auto">
			{isLoadingCashRegisters
				? Array.from({ length: 4 }).map((_, index) => (
						<Skeleton key={index} className="h-8 w-24 shrink-0 rounded-full" />
					))
				: cashRegisters?.map((tab) => {
						const isActive = activeTab?.id === tab?.id;
						return (
							<button
								key={tab?.id}
								type="button"
								onClick={() => {
									setSelectedCashRegisterId(tab?.id);
									setActiveTab(tab);
								}}
								className={`fin-pill shrink-0 cursor-pointer ${
									isActive ? 'fin-pill-active' : ''
								}`}
							>
								<EllipsesText name={tab?.name} side="bottom" align="center" />
							</button>
						);
					})}
		</div>
	);
}

interface CashDeskGraphFilterSelectViewProps {
	cashRegisters: CashType[];
	isLoadingCashRegisters: boolean;
	setSelectedCashRegisterId: Dispatch<SetStateAction<string | null>>;
}

function CashDeskGraphFilterSelectView({
	cashRegisters,
	setSelectedCashRegisterId,
	isLoadingCashRegisters,
}: CashDeskGraphFilterSelectViewProps) {
	const options = useCreateSelectOptions(cashRegisters, {
		labelKey: 'name',
		valueKey: 'id',
	});
	const { t } = useTranslation();
	return (
		<div className="w-full md:max-w-60">
			<ReactSelect
				options={options}
				isClearable={true}
				isSearchable={true}
				className="w-full"
				onChange={(x) => {
					if (x) setSelectedCashRegisterId(x as string);
					else setSelectedCashRegisterId(null);
				}}
				placeholder={t("Kassalar bo'yicha")}
				isLoading={isLoadingCashRegisters}
			/>
		</div>
	);
}
