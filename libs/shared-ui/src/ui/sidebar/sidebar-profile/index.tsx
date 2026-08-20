import { useDeviceWidth } from '@esm-front/shared/hooks';
import { removeAccessToken, removeRefreshToken } from '@esm-front/shared';
import type { SidebarProfileMenuProps } from '@esm-front/shared/interface';
import type { UserDataProps } from '@esm-front/shared/types';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { LogOut, UserCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
	Drawer,
	DrawerContent,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
} from '../../drawer';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuShortcut,
	DropdownMenuTrigger,
} from '../../dropdown-menu';
import { ScrollArea } from '../../scroll-area';

interface SidebarProfileProps {
	userData: UserDataProps | undefined;
	menu: SidebarProfileMenuProps[];
}

const SidebarProfile = ({ userData, menu }: SidebarProfileProps) => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
	const { isMobile } = useDeviceWidth();

	const handleLogOut = useCallback(() => {
		removeAccessToken();
		removeRefreshToken();
		navigate('/login');
	}, [navigate]);

	const handleNavigateOnShortcutClick = useCallback(
		(path: string) => {
			navigate(path);
			setIsDropdownOpen(false);
		},
		[navigate],
	);

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			const isCtrlShift = event.ctrlKey && event.shiftKey;
			if (isCtrlShift) {
				const key = event.key.toUpperCase();
				const menuItem = menu.find((item) => {
					const shortcutKey = item?.shortcut?.split('+').pop();
					return shortcutKey === key;
				});

				if (menuItem) {
					event.preventDefault();
					handleNavigateOnShortcutClick(menuItem.path);
				}
			}
		};

		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [menu, handleNavigateOnShortcutClick]);

	const renderSidebarProfileContent = () => (
		<>
			<div className="flex flex-col items-center p-2">
				<h1 className="py-2 font-medium text-xl">
					{t('Salom')} {userData?.first_name}
				</h1>
			</div>
			<DropdownMenuLabel className="text-center font-medium text-sm">
				{t('Hisobingiz va sozlamalaringizni boshqaring')}
			</DropdownMenuLabel>
			<DropdownMenuGroup>
				<ScrollArea className="max-h-32 overflow-y-auto">
					{menu?.map((item) => (
						<div key={item.path}>
							<DropdownMenuSeparator />
							<DropdownMenuItem
								className="cursor-pointer font-medium text-sm flex items-center justify-between"
								onClick={() => handleNavigateOnShortcutClick(item.path)}
							>
								<div className="flex items-center gap-2">
									<div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent">
										{item.icon}
									</div>
									<span>{item.label}</span>
								</div>
								<DropdownMenuShortcut className="text-xs tracking-widest opacity-60 text-muted-foreground">
									{item.shortcut}
								</DropdownMenuShortcut>
							</DropdownMenuItem>
						</div>
					))}
				</ScrollArea>
			</DropdownMenuGroup>
			<DropdownMenuSeparator />
			<DropdownMenuItem
				onClick={handleLogOut}
				className="cursor-pointer font-medium text-red-500 text-sm px-2 dark:bg-destructive/20 dark:text-white"
			>
				<div className="flex h-8 w-8 items-center justify-center rounded-full bg-destructive/10 text-destructive dark:bg-destructive/10 dark:text-white">
					<LogOut size={ACTIONS_ICON_SIZE} />
				</div>
				<span className="ml-1 text-sm">{t('Chiqish')}</span>
			</DropdownMenuItem>
		</>
	);

	return isMobile ? (
		<Drawer>
			<DrawerTrigger asChild>
				<UserCircle className="cursor-pointer" size={22} />
			</DrawerTrigger>
			<DrawerContent>
				<DrawerHeader>
					<div className="flex flex-col items-center p-2">
						<h1 className="py-2 font-medium text-lg">
							{t('Hello')} {userData?.first_name}
						</h1>
					</div>
					<DrawerTitle className="text-center font-medium text-base">
						{t('Hisobingiz va sozlamalaringizni boshqaring')}
					</DrawerTitle>
				</DrawerHeader>
				<div className="flex flex-col gap-2 p-2">
					{menu?.map((item) => (
						<div
							key={item.path}
							className="flex items-center gap-2 cursor-pointer underline"
							onClick={(event) => {
								event.stopPropagation();
								handleNavigateOnShortcutClick(item.path);
							}}
						>
							<div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent">
								{item.icon}
							</div>
							<span className="text-sm">{item.label}</span>
						</div>
					))}
				</div>
				<div onClick={handleLogOut} className="flex items-center gap-2 p-2">
					<div className="flex h-8 w-8 items-center justify-center rounded-full bg-destructive/10 text-destructive">
						<LogOut size={ACTIONS_ICON_SIZE} />
					</div>
					<span className="cursor-pointer font-medium text-red-500 text-sm px-2">
						{t('Chiqish')}
					</span>
				</div>
			</DrawerContent>
		</Drawer>
	) : (
		<DropdownMenu open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
			<DropdownMenuTrigger className="cursor-pointer" asChild>
				<UserCircle size={22} />
			</DropdownMenuTrigger>
			<DropdownMenuContent className="w-80 bg-background">
				{renderSidebarProfileContent()}
			</DropdownMenuContent>
		</DropdownMenu>
	);
};

export default SidebarProfile;
