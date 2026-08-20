import type { FC } from 'react';
import { useTranslation } from 'react-i18next';

interface GroupPaymentsHeaderProps {
	total: number;
}

export const GroupPaymentsHeader: FC<GroupPaymentsHeaderProps> = ({
	total,
}) => {
	const { t } = useTranslation();

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">
					{t("Guruh to'lovlari ro'yhati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t("guruh to'lov")}` : `${t('Mavjud emas')}`}
				</span>
			</div>
		</header>
	);
};
