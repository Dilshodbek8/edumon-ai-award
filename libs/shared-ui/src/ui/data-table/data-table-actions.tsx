import type { Row } from '@tanstack/react-table';
import type { LucideIcon } from 'lucide-react';
import { MoreHorizontalIcon } from 'lucide-react';
import { Button } from '../button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '../dropdown-menu';
import { DynamicTooltip } from '../tooltip';

export interface DataTableAction<T> {
	label: string;
	icon: LucideIcon;
	onClick: (row: T, index?: number) => void;
	variant?: 'default' | 'destructive';
}

interface DataTableActionsProps<T> {
	row: Row<T>;
	actions: DataTableAction<T>[];
	variant?: 'inline' | 'dropdown';
}

export const DataTableActions = <T,>({
	row,
	actions,
	variant = 'inline',
}: DataTableActionsProps<T>) => {
	if (variant === 'dropdown') {
		return (
			<DropdownMenu>
				<DropdownMenuTrigger onClick={(e) => e.stopPropagation()} asChild>
					<Button
						variant="ghost"
						size="icon"
						className="h-8 w-8 rounded-sm"
						type="button"
					>
						<MoreHorizontalIcon className="h-4 w-4" />
						<span className="sr-only">Open menu</span>
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end">
					{actions.map((action, index) => {
						const Icon = action.icon;
						return (
							<DropdownMenuItem
								key={index}
								onClick={(e) => {
									e.preventDefault();
									e.stopPropagation();

									action.onClick(row.original, row.index);
								}}
								className={
									action.variant === 'destructive'
										? 'text-destructive focus:text-destructive'
										: ''
								}
							>
								<Icon className="mr-2 h-4 w-4" />
								{action.label}
							</DropdownMenuItem>
						);
					})}
				</DropdownMenuContent>
			</DropdownMenu>
		);
	}

	return (
		<div className="relative flex items-center justify-center">
			<MoreHorizontalIcon className="h-4 w-4 text-muted-foreground/40 transition-opacity duration-150 group-hover:opacity-0" />
			<div className="absolute inset-0 flex items-center justify-center gap-1.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
				{actions.map((action, index) => {
					const Icon = action.icon;
					const isDestructive = action.variant === 'destructive';
					return (
						<DynamicTooltip key={index} content={action.label}>
							<Button
								onClick={(e) => {
									e.preventDefault();
									e.stopPropagation();
									action.onClick(row.original);
								}}
								size="icon"
								aria-label={action.label}
								className={
									isDestructive
										? 'size-8 cursor-pointer rounded-full border-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive'
										: 'size-8 cursor-pointer rounded-full border-0 text-muted-foreground hover:bg-primary/10 hover:text-primary'
								}
								variant="ghost"
								type="button"
							>
								<Icon className="h-4 w-4" />
							</Button>
						</DynamicTooltip>
					);
				})}
			</div>
		</div>
	);
};
