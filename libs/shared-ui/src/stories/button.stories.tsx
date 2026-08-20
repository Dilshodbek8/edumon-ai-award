import type { Meta, StoryObj } from '@storybook/react';
import { PersonStandingIcon, PlusIcon } from 'lucide-react';
import '../../.storybook/preview';
import { Button } from '../ui/button';

const meta: Meta<typeof Button> = {
	component: Button,
	title: 'Button',
	tags: ['autodocs'],
	argTypes: {
		variant: {
			control: { type: 'select' },
			options: [
				'default',
				'destructive',
				'outlined',
				'outline',
				'secondary',
				'ghost',
				'link',
			],
		},
		size: {
			control: { type: 'select' },
			options: ['default', 'sm', 'lg', 'icon'],
		},
		icon: {
			control: { type: 'boolean' },
		},
		full: {
			control: { type: 'boolean' },
		},
		loading: {
			control: { type: 'boolean' },
		},
		disabled: {
			control: { type: 'boolean' },
		},
	},
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Default: Story = {
	args: {
		variant: 'default',
		size: 'default',
		children: 'Default Button',
	},
};

export const WithIcon: Story = {
	args: {
		variant: 'default',
		size: 'default',
		icon: <PlusIcon className="h-5 w-5" />,
		children: 'Button with icon',
	},
};

export const IconOnly: Story = {
	args: {
		variant: 'ghost',
		size: 'icon',
		className: 'size-9',
		onClick: () => alert('Icon only button clicked'),
		children: <PersonStandingIcon className="h-5 w-5" />,
	},
};
