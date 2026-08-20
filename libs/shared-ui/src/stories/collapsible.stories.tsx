import type { Meta, StoryObj } from '@storybook/react';
import { ChevronsUpDown } from 'lucide-react';

import { useState } from 'react';
import { Button } from '../ui/button';
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from '../ui/collapsible';

/**
 * An interactive component which expands/collapses a panel.
 */
const meta = {
	title: 'Collapsible',
	component: Collapsible,
	tags: ['autodocs'],
	argTypes: {},
	args: {
		className: 'w-96',
		disabled: false,
	},
	render: () => {
		const [isOpen, setIsOpen] = useState(false);
		return (
			<Collapsible
				open={isOpen}
				onOpenChange={setIsOpen}
				className="flex w-[350px] flex-col gap-2"
			>
				<div className="flex items-center justify-between gap-4 px-4">
					<h4 className="text-sm font-semibold">@peduarte starred 3 repositories</h4>
					<CollapsibleTrigger asChild>
						<Button variant="ghost" size="icon" className="size-8">
							<ChevronsUpDown />
							<span className="sr-only">Toggle</span>
						</Button>
					</CollapsibleTrigger>
				</div>
				<div className="rounded-md border px-4 py-2 font-mono text-sm">
					@radix-ui/primitives
				</div>
				<CollapsibleContent className="flex flex-col gap-2">
					<div className="rounded-md border px-4 py-2 font-mono text-sm">
						@radix-ui/colors
					</div>
					<div className="rounded-md border px-4 py-2 font-mono text-sm">
						@stitches/react
					</div>
				</CollapsibleContent>
			</Collapsible>
		);
	},
	parameters: {
		layout: 'centered',
	},
} satisfies Meta<typeof Collapsible>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * The default form of the collapsible.
 */
export const Default: Story = {};

/**
 * Use the `disabled` prop to disable the interaction.
 */
export const Disabled: Story = {
	args: {
		disabled: true,
	},
};
