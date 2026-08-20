import { useColorMode } from '@esm-front/shared/hooks';
import {
	CommandDialog,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
	CommandSeparator,
	ScrollArea,
} from '@esm-front/shared-ui';
import { ArrowRightIcon, SunMoonIcon } from 'lucide-react';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import getPageNavigationRoutes from '../../constants/command-menu-routes';
import { useSearch } from '../../context/search-context';

export function CommandMenu() {
	const navigate = useNavigate();
	const { t } = useTranslation();
	const { open, setOpen } = useSearch();
	const sidebarData = getPageNavigationRoutes(t);
	const [theme, setTheme] = useColorMode();

	const runCommand = useCallback(
		(command: () => unknown) => {
			setOpen(false);
			command();
		},
		[setOpen],
	);

	function toggleTheme() {
		if (typeof setTheme === 'function') {
			setTheme(theme === 'light' ? 'dark' : 'light');
			setOpen(false);
		}
	}

	return (
		<CommandDialog modal open={open} onOpenChange={setOpen}>
			<CommandInput autoFocus={false} placeholder={t('Qidiruv')} />
			<CommandList>
				<ScrollArea type="hover">
					<CommandEmpty>{t("Ma'lumot topilmadi")}</CommandEmpty>
					{sidebarData.map((group) => (
						<CommandGroup key={group.title} heading={group.title}>
							{group.menu.map((navItem, i) => (
								<div key={`group-${i}`} className="space-y-1">
									{navItem.path && (
										<CommandItem
											key={`${navItem.path}-${i}`}
											value={navItem.title}
											className="cursor-pointer w-full h-10 hover:bg-accent"
											onSelect={() => {
												runCommand(() => navigate(navItem.path as string));
											}}
										>
											<div className="mr-1 flex items-center justify-center">
												{navItem.icon || (
													<ArrowRightIcon className="text-muted-foreground/80" />
												)}
											</div>
											<span className="text-base font-medium">{navItem.title}</span>
										</CommandItem>
									)}
									{navItem.children?.map((subItem, j) => (
										<CommandItem
											key={`${subItem.path}-${j}`}
											value={subItem.title}
											className="cursor-pointer w-full h-10 hover:bg-accent ml-2 pl-1"
											onSelect={() => {
												runCommand(() => navigate(subItem.path as string));
											}}
										>
											<div className="mr-1 flex items-center justify-center">
												{subItem.icon || (
													<ArrowRightIcon className="text-muted-foreground/60" />
												)}
											</div>
											<span className="text-base font-medium">{subItem.title}</span>
										</CommandItem>
									))}
								</div>
							))}
						</CommandGroup>
					))}

					<CommandSeparator />
					<CommandGroup heading={t('Theme')}>
						<CommandItem
							className="cursor-pointer w-full h-10 hover:bg-accent ml-2 pl-1"
							onSelect={toggleTheme}
						>
							<SunMoonIcon className="text-muted-foreground/80" />
							<span className="text-base font-medium">{t('Toggle theme')}</span>
						</CommandItem>
					</CommandGroup>
				</ScrollArea>
			</CommandList>
		</CommandDialog>
	);
}
