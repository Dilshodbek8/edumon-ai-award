import type { Meta, StoryObj } from '@storybook/react';
import { Badge, type BadgeProps } from '../ui/badge';

const meta = {
	title: 'Badge',
	render: (args) => <Badge {...args}>{args.children}</Badge>,
	tags: ['autodocs'],
	args: {
		variant: 'default',
		children: 'Badge',
		className: '',
	},
	argTypes: {
		variant: {
			control: { type: 'select' },
			options: ['default', 'secondary', 'outline', 'destructive'],
		},
	},
	parameters: {
		layout: 'centered',
	},
} satisfies Meta<BadgeProps>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
	args: {
		variant: 'outline',
	},
};
