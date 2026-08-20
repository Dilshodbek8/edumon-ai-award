import type { Meta, StoryFn } from '@storybook/react';
import { NumberTicker } from '../ui/number-ticker';

export default {
	title: 'NumberTicker',
	component: NumberTicker,
	argTypes: {
		value: { control: 'number' },
		direction: { control: 'radio', options: ['up', 'down'] },
		delay: { control: 'number' },
		decimalPlaces: { control: 'number' },
		className: { control: 'text' },
	},
} as Meta;

const Template: StoryFn = (args) => <NumberTicker value={1000} {...args} />;

export const Default = Template.bind({});
Default.args = {
	value: 1000,
	direction: 'up',
	delay: 0,
	decimalPlaces: 0,
	className: '',
};

export const Delayed = Template.bind({});
Delayed.args = {
	value: 5000,
	direction: 'down',
	delay: 2, // 2 seconds delay
	decimalPlaces: 0,
	className: 'text-red-500',
};

export const WithDecimals = Template.bind({});
WithDecimals.args = {
	value: 1234.5678,
	direction: 'up',
	delay: 0,
	decimalPlaces: 2,
	className: 'text-blue-500',
};

export const ZeroValue = Template.bind({});
ZeroValue.args = {
	value: 0,
	direction: 'up',
	delay: 0,
	decimalPlaces: 0,
	className: 'text-gray-500',
};
