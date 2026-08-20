import { Button } from '@esm-front/shared-ui';
import { MessageSquareWarning, PlusIcon } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

interface Props {
	total: number;
}

export const FeedbackHeader: FC<Props> = ({ total }) => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex responsive-xs:flex-col responsive-xs:items-start items-center gap-3">
				<span className="grid h-10 w-10 place-items-center rounded-full border border-primary/30 bg-primary/10 text-primary">
					<MessageSquareWarning className="h-5 w-5" />
				</span>
				<div className="flex flex-col gap-1">
					<h1 className="font-medium md:text-xl text-lg leading-none">
						{t('Fikr-mulohaza va bug hisobotlari')}
					</h1>
					<span
						className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
						aria-live="polite"
					>
						{total ? `${total} ${t('murojaat')}` : t('Mavjud emas')}
					</span>
				</div>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<Button
					aria-label={t('Yangi murojaat')}
					onClick={() => navigate('/client-feedback/create')}
					className="w-full focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
				>
					<PlusIcon className="h-5 w-5" />
					<span className="ml-1">{t('Yangi murojaat')}</span>
				</Button>
			</div>
		</header>
	);
};
