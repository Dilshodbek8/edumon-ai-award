import type { Meta, StoryObj } from '@storybook/react';
import { Mail } from 'lucide-react';
import { Button } from '../ui/button';
import { Input, type InputProps } from '../ui/input';
import { Label } from '../ui/label';

const meta = {
	title: 'Input',
	component: (args) => <Input {...args} />,
	args: {
		type: 'text',
	},
	argTypes: {
		type: {
			control: { type: 'select' },
			options: [
				'file',
				'email',
				'password',
				'text',
				'checkbox',
				'radio',
				' date',
				'datetime-local',
				'email',
				'hidden',
				'image',
				'month',
				'number',
				'password',
				'range',
				'reset',
				'search',
				'submit',
				'tel',
				'time',
				'url',
				'week',
			],
		},
	},
	parameters: {
		layout: 'centered',
	},
} satisfies Meta<InputProps>;

export default meta;

type Story = StoryObj<typeof meta>;

export const InputDefault: Story = {
	args: {
		type: 'text',
		placeholder: 'Name',
	},
};

export const InputFile: Story = {
	args: {},
	render: (_args) => (
		<>
			<div className="grid w-full max-w-sm items-center gap-1.5">
				<Label htmlFor="picture">Picture</Label>
				<Input id="picture" type="file" />
			</div>
		</>
	),
};

export const InputDisabled: Story = {
	args: {
		disabled: true,
	},
	render: (args) => <Input type="email" placeholder="Email" {...args} />,
};

export const InputWithLabel: Story = {
	args: {},
	render: (_args) => (
		<div className="grid w-full max-w-sm items-center gap-1.5">
			<Label htmlFor="email">Email</Label>
			<Input type="email" id="email" placeholder="Email" />
		</div>
	),
};

export const InputWithIcons: Story = {
	args: {},
	render: (_args) => (
		<div className="flex w-full max-w-sm items-center space-x-2">
			<Input
				startIcon={<Mail className="h-4 w-4" />}
				type="email"
				id="email"
				className="pl-8"
				placeholder="Email"
			/>
			<Button type="submit">Subscribe</Button>
		</div>
	),
};
