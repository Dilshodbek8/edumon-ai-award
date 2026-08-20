import type { Meta, StoryObj } from '@storybook/react';
import { EmptyChartMessage } from '../ui/empty-chart-message';

const meta: Meta<typeof EmptyChartMessage> = {
	title: 'EmptyChartMessage',
	component: EmptyChartMessage,
	tags: ['autodocs'],
	argTypes: {
		date: {
			control: 'text',
			description: 'The date to display in the no data message',
		},
		emphasisText: {
			control: 'text',
			description: 'Optional text to highlight in the feedback message',
		},
		feedBack: {
			control: 'text',
			description: 'Custom feedback message (will be translated)',
		},
	},
};

export default meta;
type Story = StoryObj<typeof EmptyChartMessage>;

export const Default: Story = {
	args: {
		date: 'last week',
	},
};

export const WithCustomFeedback: Story = {
	args: {
		date: 'last month',
		feedBack: 'Try adjusting your date range',
	},
};

export const WithHighlight: Story = {
	args: {
		date: 'last quarter',
		emphasisText: 'date range',
		feedBack: 'Change the date range for more results',
	},
};
