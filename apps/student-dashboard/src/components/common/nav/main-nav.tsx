import {
	cn,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@esm-front/shared-ui';
import { ChevronDown } from 'lucide-react';
import type { HTMLAttributes } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, useLocation } from 'react-router-dom';
import { generateNavigation } from '../../../constants/main';

interface NavigationItem {
	id: string;
	title: string;
	href: string;
	subMenu?: NavigationItem[];
}

function isPathActive(currentPath: string, path: string, id: string) {
	const normalizedId = `/${id}`;
	return (
		currentPath === path ||
		currentPath.startsWith(path) ||
		currentPath === normalizedId ||
		currentPath.startsWith(`${normalizedId}/`)
	);
}

export function MainNav({ className, ...props }: HTMLAttributes<HTMLElement>) {
	const { t } = useTranslation();
	const location = useLocation();
	const pageNavigation = generateNavigation(t) as NavigationItem[];

	return (
		<nav
			className={cn('flex items-center justify-center space-x-2', className)}
			{...props}
		>
			{pageNavigation.map((element) => {
				const isActive = isPathActive(location.pathname, element.href, element.id);

				if (element.subMenu) {
					return (
						<DropdownMenu key={element.id}>
							<DropdownMenuTrigger
								className={cn('flex items-center rounded-lg p-2 text-sm', {
									'bg-secondary': isActive,
								})}
							>
								{element.title}
								<ChevronDown className="ml-1 h-4 w-4" />
							</DropdownMenuTrigger>
							<DropdownMenuContent>
								{element.subMenu.map((subItem) => {
									const isSubActive = isPathActive(
										location.pathname,
										subItem.href,
										subItem.id,
									);

									return (
										<DropdownMenuItem
											className="cursor-pointer hover:bg-muted"
											key={subItem.id}
											asChild
										>
											<NavLink
												to={subItem.href}
												className={cn('w-full cursor-pointer', {
													'bg-accent': isSubActive,
												})}
											>
												{subItem.title}
											</NavLink>
										</DropdownMenuItem>
									);
								})}
							</DropdownMenuContent>
						</DropdownMenu>
					);
				}

				return (
					<NavLink
						className={cn('rounded-lg p-2 text-sm', {
							'bg-secondary': isActive,
						})}
						key={element.id}
						to={element.href}
					>
						{element.title}
					</NavLink>
				);
			})}
		</nav>
	);
}
