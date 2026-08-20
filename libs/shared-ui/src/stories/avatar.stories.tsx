import type { Meta, StoryObj } from '@storybook/react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';

const meta = {
	title: 'Avatar',
	render: (_args) => (
		<Avatar>
			<AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
			<AvatarFallback>Shadcn</AvatarFallback>
		</Avatar>
	),
	tags: ['autodocs'],
	parameters: {
		layout: 'centered',
	},
} satisfies Meta<{}>;

export default meta;

type Story = StoryObj<typeof meta>;

export const AvatarWithImage: Story = {
	args: {},
	render: (_args) => (
		<Avatar>
			<AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
			<AvatarFallback>Shadcn</AvatarFallback>
		</Avatar>
	),
};
export const AvatarWithFallback: Story = {
	args: {},
	render: (_args) => (
		<Avatar>
			<AvatarImage src="" alt="@shadcn" />
			<AvatarFallback>CN</AvatarFallback>
		</Avatar>
	),
};

export const WithRing: Story = {
	render: (_args) => (
		<Avatar className="ring-2 ring-green-500 ring-offset-[3px] ring-offset-background">
			<AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
			<AvatarFallback>CN</AvatarFallback>
		</Avatar>
	),
};
