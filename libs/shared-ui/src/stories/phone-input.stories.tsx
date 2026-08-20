import type { Meta, Story } from '@storybook/react';
import { useState } from 'react';
import { PhoneInput } from '../ui/phone-input';

export default {
	title: 'PhoneInput',
	component: PhoneInput,
	args: {
		withCountrySelect: true,
		defaultCountry: 'RU',
	},
	parameters: {
		layout: 'centered',
	},
} as Meta;

const Template: Story = (args) => {
	const [value, setValue] = useState<string | undefined>(undefined);

	return (
		<PhoneInput
			{...args}
			value={value}
			onChange={(newValue) => setValue(newValue)}
		/>
	);
};

export const Default = Template.bind({});
Default.args = {
	withCountrySelect: true,
};
