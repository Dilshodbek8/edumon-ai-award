import { PanelLeftIcon, PanelRightIcon } from 'lucide-react';
import type { FC } from 'react';
import { useSidebar } from '../../store';
import { Button } from '../../ui/button';
import { DarkModeSwitcher } from '../../ui/dark-mode-switcher';

export const Header: FC = () => {
	const sidebarStore = useSidebar();
	return (
		<header className="flex h-16 items-center justify-between gap-3 bg-background px-3 shadow">
			{sidebarStore.isOpen ? (
				<Button
					variant="outline"
					size="icon"
					className="size-9 cursor-pointer"
					onClick={sidebarStore.toggleOpen}
				>
					<PanelLeftIcon />
				</Button>
			) : (
				<Button
					onClick={sidebarStore.toggleOpen}
					variant="outline"
					size="icon"
					className="size-9 cursor-pointer"
				>
					<PanelRightIcon />
				</Button>
			)}

			<div className="flex items-center gap-3">
				<DarkModeSwitcher />
			</div>
		</header>
	);
};
