import type { Meta, StoryFn } from '@storybook/react';
import { EllipsesText } from '../ui/ellipses-text';

export default {
	title: 'EllipsesText',
	component: EllipsesText,
	argTypes: {
		name: { control: 'text' },
		className: { control: 'text' },
		align: {
			control: {
				type: 'select',
				options: ['start', 'center', 'end'],
			},
		},
		side: {
			control: {
				type: 'select',
				options: ['top', 'right', 'bottom', 'left'],
			},
		},
		onClick: { action: 'clicked' },
		readOnly: { control: 'boolean' },
	},
} as Meta;

const Template: StoryFn<typeof EllipsesText> = (args) => (
	<EllipsesText {...args} />
);

export const Default = Template.bind({});
Default.args = {
	name: 'This is a short text',
	className: 'text-gray-800',
	align: 'start',
	side: 'right',
	readOnly: false,
};

export const LongText = Template.bind({});
LongText.args = {
	name:
		'This is a very long text that will not fit inside the container and should trigger the ellipsis behavior. Hover over this text to see the full content displayed in a tooltip-like hover card.',
	className: 'text-gray-800 w-48',
	align: 'start',
	side: 'bottom',
	readOnly: false,
};

export const ReadOnly = Template.bind({});
ReadOnly.args = {
	name: 'This text is read-only and cannot be clicked.',
	className: 'text-gray-500',
	align: 'start',
	side: 'right',
	readOnly: true,
};

export const CustomStyling = Template.bind({});
CustomStyling.args = {
	name: 'This text has custom styling applied.',
	className: 'text-blue-500 font-medium',
	tooltipClassName: 'bg-yellow-100 text-yellow-800 p-2 rounded',
	align: 'center',
	side: 'top',
	readOnly: false,
};
