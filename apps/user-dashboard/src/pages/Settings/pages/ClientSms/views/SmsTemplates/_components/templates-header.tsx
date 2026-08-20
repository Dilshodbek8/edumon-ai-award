import { Button } from '@esm-front/shared-ui';
import { FileTextIcon, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

interface TemplatesHeaderProps {
	total: number;
}

export default function TemplatesHeader({ total }: TemplatesHeaderProps) {
	const { t } = useTranslation();
	const navigate = useNavigate();

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/60 bg-card px-5 py-4 shadow-sm md:flex-nowrap">
			<div className="flex items-center gap-3">
				<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-md shadow-primary/30">
					<FileTextIcon className="h-5 w-5 text-primary-foreground" />
				</div>
				<div>
					<h1 className="text-lg font-semibold tracking-tight md:text-xl">
						{t("Sms shablonlar ro'yhati")}
					</h1>
					<p className="text-xs text-muted-foreground" aria-live="polite">
						{total > 0 ? `${total} ${t('shablon')}` : t('Mavjud emas')}
					</p>
				</div>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<Button
					aria-label={t("Shablon qo'shish")}
					onClick={() => navigate('/settings/client-sms/sms-templates/create')}
					className="gap-2 rounded-xl"
				>
					<Plus className="h-4 w-4" />
					{t("Shablon qo'shish")}
				</Button>
			</div>
		</header>
	);
}
