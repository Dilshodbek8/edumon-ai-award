import type { Meta, StoryObj } from '@storybook/react';

import { Button } from '../ui/button';
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '../ui/dialog';

/**
 * A window overlaid on either the primary window or another dialog window,
 * rendering the content underneath inert.
 */
const meta = {
	title: 'Dialog',
	component: Dialog,
	tags: ['autodocs'],
	argTypes: {
		modal: {
			description:
				'Whether the dialog should be modal and block the rest of the UI.',
			control: 'boolean',
		},
		open: {
			description: 'Whether the dialog should be open or closed.',
			control: 'boolean',
		},
		onOpenChange: {
			description: 'Callback when the dialog open state changes.',
			action: 'openChange',
		},
		defaultOpen: {
			description: 'The default open props',
			control: 'boolean',
		},
	},
	render: (args) => (
		<Dialog {...args}>
			<DialogTrigger>
				<Button>Open</Button>
			</DialogTrigger>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>Are you absolutely sure?</DialogTitle>
					<DialogDescription>
						This action cannot be undone. This will permanently delete your account
						and remove your data from our servers.
					</DialogDescription>
				</DialogHeader>
				<DialogFooter className="gap-4">
					<DialogClose asChild>
						<button type="button" className="hover:underline">
							Cancel
						</button>
					</DialogClose>
					<DialogClose asChild>
						<button
							type="button"
							className="rounded bg-primary px-4 py-2 text-primary-foreground"
						>
							Continue
						</button>
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	),
	parameters: {
		layout: 'centered',
	},
} satisfies Meta<typeof Dialog>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * The default form of the dialog.
 */
export const Default: Story = {};

export const WithCustomStyles: Story = {
	render: () => (
		<Dialog>
			<DialogTrigger asChild>
				<button type="button" className="rounded bg-green-500 px-4 py-2 text-white">
					Open Styled Dialog
				</button>
			</DialogTrigger>
			<DialogContent className="max-w-2xl border-green-500 bg-green-100">
				<DialogHeader>
					<DialogTitle className="text-green-800">Styled Dialog</DialogTitle>
					<DialogDescription className="text-green-700">
						This dialog has custom styles.
					</DialogDescription>
				</DialogHeader>
				<p className="text-green-600">Some custom styled content.</p>
				<DialogFooter>
					<DialogClose asChild>
						<Button className="bg-green-500 hover:bg-green-600">Close</Button>
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	),
};

export const WithLongContent: Story = {
	render: () => (
		<Dialog>
			<DialogTrigger asChild>
				<button
					type="button"
					className="rounded bg-purple-500 px-4 py-2 text-white"
				>
					Open Long Dialog
				</button>
			</DialogTrigger>
			<DialogContent className="max-w-3xl">
				<DialogHeader>
					<DialogTitle>Long Content Dialog</DialogTitle>
					<DialogDescription>
						This dialog contains a lot of content to test scrolling behavior.
					</DialogDescription>
				</DialogHeader>
				<div className="max-h-300 overflow-y-auto">
					<p>
						Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque consequat
						lacus sit amet est venenatis, et sagittis ex commodo.
					</p>
					<p>
						Fusce nec eros nec felis vehicula posuere nec id nisi. Nam id aliquet
						nunc.
					</p>
					{/* Add more content as needed */}
				</div>
				<DialogFooter>
					<DialogClose asChild>
						<button
							type="button"
							className="rounded bg-purple-500 px-4 py-2 text-white"
						>
							Close
						</button>
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	),
};
