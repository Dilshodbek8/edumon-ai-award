import { SearchInputComponent } from '@esm-front/shared-ui';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';

interface BranchHeaderProps {
	total: number;
}

export const BranchHeader: FC<BranchHeaderProps> = ({ total }) => {
	const { t } = useTranslation();
	return (
		<header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex responsive-xs:flex-col responsive-xs:items-start items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">
					{t("Filiallar ro'yhati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('filial')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<div className="w-full sm:gap-y-3 md:flex md:w-max md:gap-x-2">
				<SearchInputComponent
					aria-label={t('Filialni qidirish')}
					placeholder={t('Filialni qidirish')}
					className="responsive-mobile:my-2 w-full text-base md:w-72"
				/>
			</div>
		</header>
	);
};
