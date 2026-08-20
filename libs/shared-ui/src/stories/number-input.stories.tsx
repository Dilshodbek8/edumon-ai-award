import type { Meta, Story } from '@storybook/react';
import { useState } from 'react';
import { NumberInput, type NumberInputProps } from '../ui/number-input';

export default {
	title: 'NumberInput',
	component: NumberInput,
	argTypes: {
		stepper: { control: 'number' },
		thousandSeparator: { control: 'text' },
		placeholder: { control: 'text' },
		defaultValue: { control: 'number' },
		min: { control: 'number' },
		max: { control: 'number' },
		suffix: { control: 'text' },
		prefix: { control: 'text' },
		fixedDecimalScale: { control: 'boolean' },
		decimalScale: { control: 'number' },
	},
} as Meta;

const Template: Story<NumberInputProps> = (args) => {
	const [value, setValue] = useState<number | undefined>(args.defaultValue);

	const handleValueChange = (newValue: number | undefined) => {
		setValue(newValue);
	};

	return (
		<NumberInput
			{...args}
			value={value}
			onValueChange={handleValueChange}
			stepper={args.stepper}
			min={args.min}
			max={args.max}
			thousandSeparator={args.thousandSeparator}
			placeholder={args.placeholder}
			suffix={args.suffix}
			prefix={args.prefix}
			fixedDecimalScale={args.fixedDecimalScale}
			decimalScale={args.decimalScale}
		/>
	);
};

export const Default = Template.bind({});
Default.args = {
	placeholder: 'Enter a number',
	defaultValue: 0,
	stepper: 1,
	min: 0,
	max: 100,
	thousandSeparator: ',',
	suffix: '',
	prefix: '',
	fixedDecimalScale: false,
	decimalScale: 0,
};

export const WithPrefixAndSuffix = Template.bind({});
WithPrefixAndSuffix.args = {
	placeholder: 'Enter a number',
	defaultValue: 1000,
	stepper: 100,
	min: 0,
	max: 10000,
	thousandSeparator: ',',
	suffix: ' USD',
	prefix: '$',
	fixedDecimalScale: true,
	decimalScale: 2,
};

export const WithCustomRange = Template.bind({});
WithCustomRange.args = {
	placeholder: 'Enter a number',
	defaultValue: 50,
	stepper: 5,
	min: 10,
	max: 90,
	thousandSeparator: ',',
	suffix: ' kg',
	prefix: '',
	fixedDecimalScale: false,
	decimalScale: 1,
};

export const WithThousandSeparator = Template.bind({});
WithThousandSeparator.args = {
	placeholder: 'Enter a number',
	defaultValue: 1234567,
	stepper: 10,
	min: 0,
	max: 10000000,
	thousandSeparator: ',',
	suffix: '',
	prefix: '',
	fixedDecimalScale: true,
	decimalScale: 2,
};
