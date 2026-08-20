import { DarkModeSwitcher, LanguageSwitcher, Logo } from '@esm-front/shared-ui';
import StudentEducationCentersSelect from '../../main-branch-select';
import { MobileNav } from '../../mobile-nav';
import { NotificationDropdown } from '../../notification-dropdown';
import { MainNav } from '../nav/main-nav';
import { UserNav } from '../nav/user-nav';

export function MainHeader() {
	return (
		<header className="w-full">
			<div className="flex h-14 w-full items-center justify-between border-b px-4">
				<div className="flex items-center gap-2">
					<div className="block xl:hidden">
						<MobileNav />
					</div>
					<Logo logoIcon="/images/logo-icon.png" />
				</div>

				<div className="hidden xl:block">
					<MainNav />
				</div>

				<div className="flex items-center gap-2">
					<div className="hidden w-max items-center gap-3 xl:flex">
						<StudentEducationCentersSelect />
						<NotificationDropdown />
						<LanguageSwitcher className="max-w-fit" />
						<div className="min-w-12 mx-auto">
							<DarkModeSwitcher />
						</div>
					</div>
					<UserNav />
				</div>
			</div>
		</header>
	);
}
