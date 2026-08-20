import { Button } from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import { Plus } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { PlanFeaturesSchemaType } from '../schema';

interface Props {
	total: number;
	setActions: SetPageActions;
}

export const PlanFeatureHeader = ({ total, setActions }: Props) => {
	const { t } = useTranslation();
	const { reset } = useFormContext<PlanFeaturesSchemaType>();
	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex responsive-xs:flex-col responsive-xs:items-start items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">
					{t("Tarif imkoniyatlari ro'yxati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('imkoniyatlar')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<Button
					onClick={() => {
						reset({
							description_en: undefined,
							description_ru: undefined,
							description_uz: undefined,
							name_en: undefined,
							name_ru: undefined,
							name_uz: undefined,
							type: undefined,
						});
						setActions({ isOpen: true, type: 'create' });
					}}
					className="focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
				>
					<Plus className="h-5 w-5" />
					<span className="ml-1">{t("Tarif imkoniyat qo'shish")}</span>
				</Button>
			</div>
		</header>
	);
};
