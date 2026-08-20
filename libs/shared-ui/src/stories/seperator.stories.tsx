import type { Meta, StoryObj } from '@storybook/react';
import { Separator } from '../ui/seperator';

const meta = {
	title: 'Separator',
	component: () => (
		<div>
			<div className="space-y-1">
				<h4 className="font-medium text-sm leading-none">Radix Primitives</h4>
				<p className="text-muted-foreground text-sm">
					An open-source UI component library.
				</p>
			</div>
			<Separator className="my-4" />
			<div className="flex h-5 items-center space-x-4 text-sm">
				<div>Blog</div>
				<Separator orientation="vertical" />
				<div>Docs</div>
				<Separator orientation="vertical" />
				<div>Source</div>
			</div>
		</div>
	),
	parameters: {
		layout: 'centered',
	},
} satisfies Meta<{}>;

export default meta;

type Story = StoryObj<typeof meta>;

export const SeparatorVertical: Story = {
	args: {},
};

export const SeparatorHorizontal: Story = {
	args: {},
	render: () => (
		<div className="flex flex-col gap-2">
			<h1>Shadcn-ui</h1>
			<Separator orientation="horizontal" />
			<p>
				This is NOT a component library. Its a collection of re-usable components
				that you can copy and paste into your apps.
			</p>
		</div>
	),
};
