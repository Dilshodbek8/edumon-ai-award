import { Button } from '@esm-front/shared-ui';
import { PlusIcon } from 'lucide-react';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { AutoCoinFormSchemaType } from '../schema';

interface AutoCoinTypeHeaderProps {
	total: number;
	setOpen: Dispatch<SetStateAction<boolean>>;
}
export const AutoCoinTypeHeader: FC<AutoCoinTypeHeaderProps> = ({
	total,
	setOpen,
}) => {
	const { t } = useTranslation();

	const { reset } = useFormContext<AutoCoinFormSchemaType>();

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex responsive-xs:flex-col responsive-xs:items-start items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">
					{t("Avtomatik coin turlari ro'yhati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('auto coin turi')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<Button
					aria-label={t('Create auto-coin type')}
					onClick={() => {
						setOpen(true);
						reset({
							name_uz: undefined,
							name_ru: undefined,
							name_en: undefined,
							description_en: undefined,
							description_ru: undefined,
							description_uz: undefined,
							type: undefined,
						});
					}}
					className="focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
				>
					<PlusIcon className="h-5 w-5" />
					<span className="ml-1">{t("Yangi auto coin turi qo'shish")}</span>
				</Button>
			</div>
		</header>
	);
};
