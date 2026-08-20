import type { SidebarProfileMenuProps } from '@esm-front/shared/interface';
import type { UserDataProps } from '@esm-front/shared/types';
import { X } from 'lucide-react';
import { useSidebar } from '../../../store/use-sidebar';
import SidebarProfile from '../sidebar-profile';

type Props = {
	userData: UserDataProps | undefined;
	menu: SidebarProfileMenuProps[];
};

export function SidebarHeader({ menu, userData }: Props) {
	const sidebarStore = useSidebar();
	return (
		<div className="flex items-center justify-start px-6 py-5">
			<div className="flex w-full items-center justify-between gap-5 text-gray-400">
				<div>
					<button type="button" onClick={sidebarStore?.onClose}>
						<X />
					</button>
				</div>
				<div>
					<SidebarProfile menu={menu} userData={userData} />
				</div>
			</div>
		</div>
	);
}
