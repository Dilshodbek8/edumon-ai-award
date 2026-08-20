import type { Meta, StoryObj } from '@storybook/react';
import { PageSidebar } from '../../ui/sidebar';

import { getDemoUserData } from './constants/get-demo-user-data';
import {
	getSidebarRoutes,
	withAllowedPermissions,
} from './constants/sidebarRoutes';
import PrimarySidebar from './demos/default-sidebar';
import { DemoLayout } from './demos/layout';

const meta: Meta<typeof PageSidebar> = {
	component: PageSidebar,
	title: 'Organisms/Sidebar',
};

type Story = StoryObj<typeof PageSidebar>;

export const Default: Story = {
	render: () => {
		const { baseUser } = getDemoUserData();
		const sidebarRoutes = getSidebarRoutes();
		return (
			<DemoLayout sidebarRoutes={sidebarRoutes} currentUser={baseUser}>
				<PrimarySidebar />
			</DemoLayout>
		);
	},
	parameters: { layout: 'fullscreen' },
};

export const WithUserAllowedPermissions: Story = {
	render: () => {
		const { userDataWithAllPermissions } = getDemoUserData();
		const sideRoutes = withAllowedPermissions();

		return (
			<DemoLayout
				sidebarRoutes={sideRoutes}
				currentUser={userDataWithAllPermissions}
			>
				<h2 className="text-center font-medium">
					After filtering this story, it appears to be based on these user
					permissions, but in reality there were more sidebar menus.
				</h2>
				<div className="bg-muted h-full w-full max-h-500 overflow-auto p-4 m-4 rounded-md">
					<pre className="text-sm font-mono font-semibold">
						{JSON.stringify(userDataWithAllPermissions, null, 2)}
					</pre>
				</div>
			</DemoLayout>
		);
	},
	parameters: { layout: 'fullscreen' },
};

export default meta;
