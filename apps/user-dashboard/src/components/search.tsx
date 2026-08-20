import { Button, cn } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { useSearch } from '../context/search-context';

interface Props {
	className?: string;
	type?: React.HTMLInputTypeAttribute;
}

export function Search({ className = '' }: Props) {
	const { setOpen } = useSearch();
	const { t } = useTranslation();
	return (
		<Button
			variant="outline"
			className={cn(
				'bg-muted/25 text-muted-foreground hover:bg-muted/50 relative h-9 flex-1 justify-start rounded-md text-sm font-normal shadow-none sm:pr-12 w-64',
				className,
			)}
			onClick={() => setOpen(true)}
		>
			<span>{t('Qidiruv')}</span>
			<kbd className="bg-muted pointer-events-none absolute top-[0.4rem] right-[0.4rem] h-5 items-center gap-1 rounded border px-1.5 !font-mono text-[10px] font-medium opacity-100 select-none flex">
				<span className="text-xs">Ctrl</span> <span>+</span>
				<span className="text-xs">K</span>
			</kbd>
		</Button>
	);
}
