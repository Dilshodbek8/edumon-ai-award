import { HistoryIcon } from 'lucide-react';
import type { FC, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface HistoryProps {
	total: number;
	children?: ReactNode;
}

export const HistoryHeader: FC<HistoryProps> = ({ total, children }) => {
	const { t } = useTranslation();
	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/60 bg-card px-5 py-4 shadow-sm md:flex-nowrap">
			<div className="flex items-center gap-3">
				<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-md shadow-primary/30">
					<HistoryIcon className="h-5 w-5 text-primary-foreground" />
				</div>
				<div>
					<h1 className="text-lg font-semibold tracking-tight md:text-xl">
						{t('Guruh tarixi')}
					</h1>
					<p className="text-xs text-muted-foreground" aria-live="polite">
						{total > 0 ? `${total} ${t('tarix')}` : t('Mavjud emas')}
					</p>
				</div>
			</div>
			{children}
		</header>
	);
};
