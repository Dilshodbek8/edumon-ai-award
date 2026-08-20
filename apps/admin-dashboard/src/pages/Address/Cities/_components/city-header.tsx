import { Button, SearchInputComponent } from '@esm-front/shared-ui';
import { PlusIcon } from 'lucide-react';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { CityFormSchemaType } from '../schema';
interface CityHeaderProps {
	total: number;
	setOpen: Dispatch<SetStateAction<boolean>>;
}
export const CityHeader: FC<CityHeaderProps> = ({ total, setOpen }) => {
	const { t } = useTranslation();
	const { reset } = useFormContext<CityFormSchemaType>();

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex responsive-xs:flex-col responsive-xs:items-start items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">
					{t("Shaharlar ro'yhati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('shaharlar')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<SearchInputComponent placeholder={t('Shaharni izlash...')} />

				<Button
					aria-label={t("Yangi shahar qo'shish")}
					onClick={() => {
						setOpen(true);
						reset({
							name_en: undefined,
							name_ru: undefined,
							name_uz: undefined,
						});
					}}
					className="focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
				>
					<PlusIcon className="h-5 w-5" />
					<span className="ml-1">{t("Yangi shahar qo'shish")}</span>
				</Button>
			</div>
		</header>
	);
};
