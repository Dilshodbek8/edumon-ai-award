import { Button } from '@esm-front/shared-ui';
import { FilterIcon, Plus } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

interface TemplatesHeaderProps {
	readonly total: number;
	readonly setRefinerOpen: Dispatch<SetStateAction<boolean>>;
}

export default function TemplatesHeader({
	total,
	setRefinerOpen,
}: TemplatesHeaderProps) {
	const { t } = useTranslation();
	const navigate = useNavigate();

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex responsive-xs:flex-col responsive-xs:items-start items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">
					{t("Sms shablonlar ro'yhati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('shablon')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<Button
					onClick={() => setRefinerOpen((prev) => !prev)}
					size="md"
					variant="secondary"
				>
					<FilterIcon className="h-5 w-5  mr-1" />
					<span className="ml-1">{t('Filt')}</span>
				</Button>

				<Button
					aria-label={t("Shablon qo'shish")}
					onClick={() => navigate('/settings/sms-templates/create')}
					className="focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
				>
					<Plus className="h-5 w-5" />
					<span className="ml-1">{t("Shablon qo'shish")}</span>
				</Button>
			</div>
		</header>
	);
}
