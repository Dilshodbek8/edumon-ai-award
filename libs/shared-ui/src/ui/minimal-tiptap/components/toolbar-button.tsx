import { useTranslation } from 'react-i18next';
import { cn } from '../../../lib/utils';
import { Button } from '../../button';
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '../../tooltip';

interface ToolbarButtonProps {
	onClick: () => void;
	isActive?: boolean;
	disabled?: boolean;
	icon: React.ReactNode;
	tooltip: string;
	shortcut?: string;
	readOnly?: boolean;
}

/**
 * Reusable toolbar button with tooltip support
 */
export function ToolbarButton({
	onClick,
	isActive = false,
	disabled = false,
	icon,
	tooltip,
	shortcut,
	readOnly = false,
}: ToolbarButtonProps) {
	const { t } = useTranslation();

	return (
		<TooltipProvider>
			<Tooltip>
				<TooltipTrigger asChild>
					<Button
						onClick={onClick}
						size="icon"
						type="button"
						variant="ghost"
						aria-readonly={readOnly}
						disabled={readOnly || disabled}
						className={cn(
							'hover:bg-accent hover:text-accent-foreground',
							isActive ? 'bg-accent text-accent-foreground' : '',
						)}
					>
						{icon}
					</Button>
				</TooltipTrigger>
				<TooltipContent>
					<div className="flex flex-col items-center text-xs">
						<span>{t(tooltip)}</span>
						{shortcut && (
							<span className="text-muted-foreground mt-1">{shortcut}</span>
						)}
					</div>
				</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	);
}
