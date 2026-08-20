import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
	Button,
	cn,
	Credenza,
	CredenzaContent,
	CredenzaTrigger,
	DarkModeSwitcher,
	LanguageSwitcher,
	Logo,
} from '@esm-front/shared-ui';
import { MenuIcon } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, useLocation } from 'react-router-dom';
import { generateNavigation } from '../../constants/main';
import StudentEducationCentersSelect from '../main-branch-select';
import { NotificationDropdown } from '../notification-dropdown';

export function MobileNav() {
	const { t } = useTranslation();
	const location = useLocation();
	const pageNavigation = generateNavigation(t);
	const [open, setOpen] = useState(false);

	return (
		<Credenza open={open} onOpenChange={setOpen}>
			<CredenzaTrigger asChild>
				<Button
					variant="ghost"
					size="icon"
					className="rounded-full [&:not(:hover)]:bg-transparent"
				>
					<MenuIcon className="h-6 w-6 text-gray-700 dark:text-gray-300" />
					<span className="sr-only">Toggle navigation menu</span>
				</Button>
			</CredenzaTrigger>
			<CredenzaContent className="p-0 max-w-full">
				<div className="border-b p-6">
					<Logo logoIcon="/images/logo-icon.png" className="h-auto w-32" />
				</div>

				<div className="flex-1 overflow-y-auto px-4 py-6">
					<nav className="flex flex-col space-y-2">
						{pageNavigation.map((element) => {
							if (element.subMenu) {
								return (
									<Accordion
										key={element.id}
										type="single"
										collapsible
										className="w-full"
									>
										<AccordionItem value={element.id}>
											<AccordionTrigger
												className={cn(
													'rounded-lg p-3 font-medium text-base transition-colors hover:no-underline',
													'data-[state=open]:bg-secondary',
													{
														'bg-secondary': location.pathname.startsWith(element.href),
													},
												)}
											>
												{element.title}
											</AccordionTrigger>
											<AccordionContent>
												<div className="flex flex-col space-y-1 pt-2">
													{element.subMenu.map((subItem) => (
														<NavLink
															key={subItem.id}
															to={subItem.href}
															onClick={() => setOpen(false)}
															className={({ isActive }) =>
																cn('rounded-lg p-3 text-base transition-colors', {
																	'bg-accent': isActive,
																	'hover:bg-muted': !isActive,
																})
															}
														>
															{subItem.title}
														</NavLink>
													))}
												</div>
											</AccordionContent>
										</AccordionItem>
									</Accordion>
								);
							}

							return (
								<NavLink
									className={({ isActive }) =>
										cn('rounded-lg p-3 font-medium text-base transition-colors', {
											'bg-secondary': isActive,
											'hover:bg-secondary/50': !isActive,
										})
									}
									key={element.id}
									to={element.href}
									onClick={() => setOpen(false)}
								>
									{element.title}
								</NavLink>
							);
						})}
					</nav>
				</div>

				<div className="mt-auto border-t p-6">
					<div className="space-y-4">
						<StudentEducationCentersSelect />
						<div className="flex items-center gap-2">
							<NotificationDropdown />
							<LanguageSwitcher />
							<DarkModeSwitcher />
						</div>
					</div>
				</div>
			</CredenzaContent>
		</Credenza>
	);
}
