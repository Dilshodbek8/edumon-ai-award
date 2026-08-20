import { BillingInterval } from '@esm-front/shared';
import { Button } from '@esm-front/shared-ui';
import { FilterIcon, PlusIcon } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { TAddOnsSchema } from '../schema';

interface TAddOnsHeaderProps {
	readonly total: number;
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
	readonly setRefinerOpen: Dispatch<SetStateAction<boolean>>;
}

export default function AddOnsHeader({
	setOpen,
	total,
	setRefinerOpen,
}: TAddOnsHeaderProps) {
	const { t } = useTranslation();
	const { reset } = useFormContext<TAddOnsSchema>();

	function handleAddAddOns() {
		setOpen(true);
		reset({
			name_uz: '',
			name_ru: '',
			name_en: '',
			description_uz: '',
			description_ru: '',
			description_en: '',
			price: undefined,
			currency_id: undefined,
			usage_type_id: undefined,
			quantity: undefined,
			is_recurring: false,
			billing_interval: BillingInterval.MONTH,
			credits_per_period: undefined,
			planUsageTypesRefiner: undefined,
			currencyIdentifier: undefined,
		});
	}

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex responsive-xs:flex-col responsive-xs:items-start items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">
					{t("Qo'shimcha xizmatlar ro'yhati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('xizmatlar')}` : t('Mavjud emas')}
				</span>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<Button
					size="md"
					variant="secondary"
					onClick={() => setRefinerOpen((prev) => !prev)}
				>
					<FilterIcon />
					{t('Filtr')}
				</Button>

				<Button
					aria-label={t("Qo'shimcha xizmat qo'shish")}
					onClick={handleAddAddOns}
					className="focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
				>
					<PlusIcon className="h-5 w-5" />
					<span className="ml-1">{t("Qo'shimcha xizmat qo'shish")}</span>
				</Button>
			</div>
		</header>
	);
}
