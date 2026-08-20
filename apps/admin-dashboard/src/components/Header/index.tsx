import {
	Button,
	DarkModeSwitcher,
	LanguageSwitcher,
	useSidebar,
} from '@esm-front/shared-ui';
import { PanelLeftIcon, PanelRightIcon } from 'lucide-react';
import type { FC } from 'react';

const Header: FC = () => {
	const sidebarStore = useSidebar();

	return (
		<header className="flex h-16 items-center justify-between gap-3 bg-background px-3 shadow">
			{sidebarStore?.isOpen ? (
				<Button
					variant="outline"
					size="icon"
					className="size-9 cursor-pointer"
					style={{ borderRadius: '7px' }}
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
					style={{ borderRadius: '7px' }}
				>
					<PanelRightIcon />
				</Button>
			)}

			<div className="flex items-center gap-3">
				<LanguageSwitcher />
				<DarkModeSwitcher />
			</div>
		</header>
	);
};

export default Header;
