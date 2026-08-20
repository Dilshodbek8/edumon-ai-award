import { SearchInputComponent } from '@esm-front/shared-ui';

import type { Dispatch, FC, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';

interface StaffHeaderProps {
	total: number;
	setSearchTerm: Dispatch<SetStateAction<string | undefined>>;
}
export const StaffHeader: FC<StaffHeaderProps> = ({ total, setSearchTerm }) => {
	const { t } = useTranslation();
	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">{t("Xodimlar ro'yhati")}</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('xodimlar')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<SearchInputComponent
					onChange={(event) => {
						const value = event.target.value;
						setSearchTerm(value);
					}}
					placeholder={t('Xodimni izlash')}
				/>
			</div>
		</header>
	);
};
