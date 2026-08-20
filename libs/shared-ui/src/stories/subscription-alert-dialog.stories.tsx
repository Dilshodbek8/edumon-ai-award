import { UserAccessLevelEnum } from '@esm-front/shared/enum';
import type {
	TUserRole,
	UserDataProps,
	UserTBranch,
} from '@esm-front/shared/types';
import type { Meta, StoryObj } from '@storybook/react';
import { nanoid } from 'nanoid';
import {
	SubscriptionPaymentAlert,
	type SubscriptionPaymentAlertProps,
} from '../ui/subscription-payment-alert';

const createMockUserData = (
	status: 'ACTIVE' | 'EXPIRED' | 'INACTIVE' | 'CANCELLED' | 'PENDING',
): UserDataProps => {
	const branchId = nanoid();
	const orgId = nanoid();
	const userId = nanoid();

	const mockBranch: UserTBranch = {
		id: branchId,
		name: 'Albison Main Branch',
		org_id: orgId,
		organization: {
			name: 'Albison Group',
			subscription: [
				{
					id: nanoid(),
					status,
				},
			],
		},
	};

	const mockRole: TUserRole = {
		id: 1,
		name: 'Business Owner',
		description: 'Has full access to organization settings and subscriptions',
		type: UserAccessLevelEnum.VIRTUAL_USER,
		created_at: new Date().toISOString(),
		updated_at: new Date().toISOString(),
		permissions: ['READ_SUBSCRIPTION', 'UPDATE_SUBSCRIPTION'],
	};

	return {
		id: userId,
		first_name: 'Xasanjon',
		last_name: 'Abdunabiyev',
		phone_number: '+998900001122',
		is_active: true,
		role_id: 1,
		virtual_role_id: nanoid(),
		password_hash: 'mocked_password_hash',
		password_attempt: '',
		created_by_id: 'system',
		created_at: new Date(Date.now() - 86400000).toISOString(),
		updated_at: new Date().toISOString(),
		photo: null,
		worker_id: nanoid(),
		user_branches: [],
		user_permissions: ['READ_SUBSCRIPTION', 'UPDATE_SUBSCRIPTION'],
		active_org_id: orgId,
		active_branch_id: branchId,
		user_organizations: [],
		today: new Date().toISOString().split('T')[0],
		isBusinessOwner: true,
		education_centers: [],
		user_role: mockRole,
		branches: [mockBranch],
		student_id: '',
	};
};

const meta: Meta<typeof SubscriptionPaymentAlert> = {
	title: 'Subscription Payment Alert',
	component: SubscriptionPaymentAlert,
	parameters: { layout: 'centered' },
};

export default meta;
type Story = StoryObj<typeof SubscriptionPaymentAlert>;

const Template = (args: SubscriptionPaymentAlertProps) => (
	<SubscriptionPaymentAlert {...args} />
);

export const Active: Story = {
	render: Template,
	args: {
		userData: createMockUserData('ACTIVE'),
		userUpdate: (user) => console.log('Mock update (ACTIVE):', user),
	},
};

export const Expired: Story = {
	render: Template,
	args: {
		userData: createMockUserData('EXPIRED'),
		userUpdate: (user) => console.log('Mock update (EXPIRED):', user),
	},
};

export const Inactive: Story = {
	render: Template,
	args: {
		userData: createMockUserData('INACTIVE'),
		userUpdate: (user) => console.log('Mock update (INACTIVE):', user),
	},
};

export const Cancelled: Story = {
	render: Template,
	args: {
		userData: createMockUserData('CANCELLED'),
		userUpdate: (user) => console.log('Mock update (CANCELLED):', user),
	},
};

export const Pending: Story = {
	render: Template,
	args: {
		userData: createMockUserData('PENDING'),
		userUpdate: (user) => console.log('Mock update (PENDING):', user),
	},
};
