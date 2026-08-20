import type { Meta, StoryObj } from '@storybook/react';
import { Progress } from '../ui/progress';

const meta = {
	title: 'Progress',
	component: Progress,
	tags: ['autodocs'],
	argTypes: {},
	args: {
		value: 30,
		max: 100,
	},
} satisfies Meta<typeof Progress>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Indeterminate: Story = {
	args: {
		value: undefined,
	},
};

/**
 * When the progress is completed.
 */
export const Completed: Story = {
	args: {
		value: 100,
	},
};
