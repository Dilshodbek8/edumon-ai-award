import { FilterIcon, ListFilterIcon } from 'lucide-react';
import type { FC, MouseEventHandler } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import { Button } from './button';

interface FilterToggleButtonProps {
	/**
	 * Number of currently active filters. Drives the active visual state
	 * (variant, icon, and badge).
	 */
	activeCount: number;
	onClick: MouseEventHandler<HTMLButtonElement>;
	className?: string;
	label?: string;
}

/**
 * Shared filter toggle button that visually reflects how many filters are
 * currently applied. When `activeCount > 0` it swaps to a filled variant,
 * switches the icon to `ListFilterIcon`, and shows a count badge.
 */
export const FilterToggleButton: FC<FilterToggleButtonProps> = ({
	activeCount,
	onClick,
	className,
	label,
}) => {
	const { t } = useTranslation();
	const isActive = activeCount > 0;

	return (
		<Button
			onClick={onClick}
			icon={
				isActive ? (
					<ListFilterIcon className="h-4 w-4" />
				) : (
					<FilterIcon className="h-4 w-4" />
				)
			}
			variant={isActive ? 'default' : 'outline'}
			size="md"
			className={cn('flex-1 sm:flex-none', className)}
			aria-label={label ?? t('Filtr')}
		>
			<span className="ml-1">{label ?? t('Filtr')}</span>
			{isActive && (
				<span className="flex h-5 w-5 items-center justify-center rounded-full bg-background px-1 text-sm font-medium text-primary">
					{activeCount}
				</span>
			)}
		</Button>
	);
};
