import { cn, Kbd, KbdGroup } from '@esm-front/shared-ui';
import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSearch } from '../../context/search-context';

interface Props {
	className?: string;
}

/**
 * The desktop search field. Phones get the icon button in the header instead,
 * so this no longer carries a second, hidden copy of itself.
 */
export default function SearchCommandTrigger({ className = '' }: Props) {
	const { setOpen } = useSearch();
	const { t } = useTranslation();

	return (
		<button
			type="button"
			onClick={() => setOpen(true)}
			className={cn(
				'flex h-9 w-full items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 text-sm text-muted-foreground transition-colors hover:border-border hover:bg-muted/70',
				className,
			)}
		>
			<Search className="h-4 w-4 shrink-0" />
			<span className="flex-1 text-left">{t('Qidirish')}</span>
			<KbdGroup>
				<Kbd>Ctrl</Kbd>
				<Kbd>K</Kbd>
			</KbdGroup>
		</button>
	);
}
