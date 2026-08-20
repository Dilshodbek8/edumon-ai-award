import {
	Button,
	DarkModeSwitcher,
	LanguageSwitcher,
	useSidebar,
} from '@esm-front/shared-ui';
import { PanelLeftIcon, PanelRightIcon } from 'lucide-react';
import type { FC } from 'react';
import BranchSelect from '../branch-select';
import { Search } from '../search';
import FeedbackButton from './feedback-button';
import HelpButton from './help-button';

const Header: FC = () => {
	const sidebarStore = useSidebar();
	return (
		<header className="flex py-3 flex-wrap items-center justify-between gap-3 bg-background px-3 shadow dark:shadow-none">
			<div className="flex items-center gap-4">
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
				<BranchSelect />
			</div>

			<div className="flex items-center gap-3">
				<Search />
				<FeedbackButton />
				<HelpButton />
				<div className="block responsive-mobile:hidden">
					<LanguageSwitcher />
				</div>
				<div className="p-2 md:p-0 lg:block hidden">
					<DarkModeSwitcher />
				</div>
			</div>
		</header>
	);
};

export default Header;
