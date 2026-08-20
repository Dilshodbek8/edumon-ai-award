import type { Meta, StoryObj } from '@storybook/react';
import type { OptionType } from '../../types';
import { ReactSelect } from '../../ui/react-select';

const meta: Meta<typeof ReactSelect> = {
	title: 'ReactSelect',
	component: ReactSelect,
	argTypes: {
		isMulti: { control: 'boolean' },
		isSearchable: { control: 'boolean' },
		isDisabled: { control: 'boolean' },
		isLoading: { control: 'boolean' },
		menuPlacement: {
			control: 'select',
			options: ['auto', 'bottom', 'top'],
		},
	},
};

export default meta;

type Story = StoryObj<typeof ReactSelect>;

const options: OptionType[] = [
	{ value: 'apple', label: 'Apple' },
	{ value: 'banana', label: 'Banana' },
	{ value: 'orange', label: 'Orange' },
	{ value: 'grape', label: 'Grape' },
	{ value: 'strawberry', label: 'Strawberry' },
	{
		value: 'long-msg',
		label:
			'This is a long message goes on here. Lorem ipsum dolor sit amet, consectetur adipiscing elit. This is a long message goes on here. Lorem ipsum dolor sit amet, consectetur adipiscing elit. This is a long message goes on here. Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
	},
];

export const SingleSelect: Story = {
	args: {
		options,
		placeholder: 'Select a fruit',
	},
};

export const MultiSelect: Story = {
	args: {
		options,
		isMulti: true,
		placeholder: 'Select fruits',
		value: ['apple', 'banana'],
		onChange: (value) => alert(value),
	},
};

export const Disabled: Story = {
	args: {
		options,
		isDisabled: true,
		placeholder: 'Select a fruit (disabled)',
	},
};

export const Loading: Story = {
	args: {
		options,
		isLoading: true,
		placeholder: 'Loading...',
	},
};
