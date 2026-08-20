import { useDeviceWidth } from '@esm-front/shared/hooks';
import type {
	SidebarMenuItemProps,
	SideRoute,
} from '@esm-front/shared/interface';
import type { Permission } from '@esm-front/shared/types';
import { ChevronDownIcon, ChevronRightIcon } from 'lucide-react';
import { memo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { cn } from '../../../lib/utils';
import { useSidebar } from '../../../store/use-sidebar';
import { Button } from '../../button';
import { SidebarHelper } from '../helpers/sidebar-helper';

interface Props {
	availablePermissions: Permission[];
	sidebarRoutes: SideRoute[];
}

function RenderItemsComponent({ availablePermissions, sidebarRoutes }: Props) {
	const { t } = useTranslation();
	const [openItems, setOpenItems] = useState<Record<string, boolean>>({});
	const location = useLocation();
	const navigate = useNavigate();
	const sidebarStore = useSidebar();
	const { isMobile } = useDeviceWidth();
	const sidebarHelper = new SidebarHelper(availablePermissions);

	const filteredSidebarMenu = sidebarHelper.filterMenu(sidebarRoutes);

	const toggleItem = (itemId: string) =>
		setOpenItems((prev) => ({ ...prev, [itemId]: !prev[itemId] }));

	const handleItemClick = (
		menuItem: SidebarMenuItemProps,
		event: React.MouseEvent,
	) => {
		if (menuItem.disabled) {
			event.preventDefault();
			return;
		}

		// If item has children, toggle the open state
		if (menuItem?.children) {
			event.preventDefault();
			toggleItem(menuItem.id);
		}

		// Close sidebar in mobile view after navigation
		if (isMobile && sidebarStore?.isOpen && !menuItem?.children) {
			sidebarStore?.setIsOpen(false);
		}

		navigate(menuItem.path as string);
	};

	return (
		<>
			{filteredSidebarMenu?.map((sidebarRoute) => (
				<div key={sidebarRoute.id}>
					<div className="pt-12">
						<div className="px-3 pb-1">
							<h3 className="font-medium text-indigo-400 text-xs tracking-widest">
								{sidebarRoute.title}
							</h3>
							<p className="font-medium text-gray-400 text-xs">
								{sidebarRoute.description}
							</p>
						</div>
					</div>

					{sidebarRoute.menu.length === 0 && (
						<div className="px-4 py-1.5">
							<p className="font-medium text-gray-400 text-xs">
								{t('Ushbu boʻlimda maqolalar mavjud emas')}
							</p>
						</div>
					)}

					{sidebarRoute.menu.map((menuItem) => {
						const isActive =
							location.pathname.includes(menuItem.id.toLowerCase()) ||
							location.pathname === menuItem.path;

						const isOpen = openItems[menuItem.id] || false;

						return (
							<div key={menuItem.id}>
								<Link
									to={menuItem.disabled ? '#' : (menuItem.path as string)}
									className={cn(
										'relative flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5',
										'opacity-80 disabled:opacity-50',
										!menuItem.disabled && 'hover:bg-gray-700 hover:opacity-100',
										isActive && 'bg-gray-700',
										menuItem.disabled && 'cursor-not-allowed opacity-50',
										menuItem?.children ? 'my-0' : 'my-1',
									)}
									aria-disabled={menuItem.disabled}
									onClick={(event) => handleItemClick(menuItem, event)}
								>
									{menuItem.icon}
									<h4 className="font-medium md:text-base text-sm">{menuItem.title}</h4>
									{menuItem.children && (
										<Button
											size="icon"
											type="button"
											variant="secondary"
											className="absolute right-2 h-max w-max bg-gray-700 p-1 text-white hover:bg-gray-600"
											aria-label={isOpen ? 'Collapse menu' : 'Expand menu'}
											onClick={(e) => {
												e.preventDefault();
												e.stopPropagation();
												toggleItem(menuItem.id);
											}}
										>
											{isOpen ? <ChevronDownIcon /> : <ChevronRightIcon />}
										</Button>
									)}
								</Link>
								{menuItem.children && isOpen ? (
									<div className="ml-3 border-indigo-600/30 border-l-2 pl-3">
										{menuItem?.children?.map((child) => {
											const childIsActive =
												location.pathname === child.path ||
												location.pathname.includes(child.id.toLowerCase());
											return (
												<Link
													className={cn(
														'relative my-1 flex cursor-pointer md:text-base text-sm items-center justify-start gap-2 rounded-sm px-2 py-1.5',
														'opacity-80 hover:bg-gray-700 hover:opacity-100',
														childIsActive && 'bg-gray-700',
													)}
													to={child.path as string}
													key={child.id}
													onClick={() => {
														if (isMobile && sidebarStore?.isOpen) {
															sidebarStore?.setIsOpen(false);
														}
													}}
												>
													{child.icon && child.icon}
													{child.title}
												</Link>
											);
										})}
									</div>
								) : null}
							</div>
						);
					})}
				</div>
			))}
		</>
	);
}
export const RenderItems = memo(RenderItemsComponent);
