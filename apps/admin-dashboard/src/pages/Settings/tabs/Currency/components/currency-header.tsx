import { Button } from '@esm-front/shared-ui';
import { CurrencyEnums } from '@esm-front/shared/enum';
import { PlusIcon } from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { CurrencySchema } from '../schema';

interface Props {
	readonly total: number;
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
}

const CurrencyHeader: FC<Props> = ({ total, setOpen }) => {
	const { t } = useTranslation();
	const [, setCurrencyCode] = useQueryState('currencyCode', parseAsString);

	const { reset } = useFormContext<CurrencySchema>();
	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex responsive-xs:flex-col responsive-xs:items-start items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">
					{t("Valyutalar ro'yhati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('Valyutalar')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<Button
					aria-label={t("Valyuta qo'shish")}
					onClick={() => {
						reset({
							conversion_rate: undefined,
							currency_code: CurrencyEnums.UZS,
							currency_name_en: '',
							currency_name_ru: '',
							currency_name_uz: '',
							minimal_currency_pair_name_en: '',
							minimal_currency_pair_name_ru: '',
							minimal_currency_pair_name_uz: '',
						});
						setCurrencyCode(null);
						setOpen(true);
					}}
					className="focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
				>
					<PlusIcon className="h-5 w-5" />
					<span className="ml-1">{t("Valyuta qo'shish")}</span>
				</Button>
			</div>
		</header>
	);
};

export default CurrencyHeader;
