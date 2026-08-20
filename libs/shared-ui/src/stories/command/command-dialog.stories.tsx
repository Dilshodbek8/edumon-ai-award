import type { Meta, StoryObj } from '@storybook/react';
import { CommandDialogInteractive } from './command-dialog';

/**
 * Command
 * To show the command menu in a dialog, use the <CommandDialog /> component.
 */
const meta = {
	title: 'CommandDialog',
	tags: ['autodocs'],
	component: CommandDialogInteractive,
	parameters: {
		layout: 'centered',
	},
} satisfies Meta<typeof CommandDialogInteractive>;

export default meta;

type Story = StoryObj<typeof meta>;

export const CommandWithCmdkDialog: Story = {
	args: {},
};
