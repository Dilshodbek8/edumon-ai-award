import type { Meta, Story } from '@storybook/react';
import type React from 'react';
import { useState } from 'react';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';

export default {
	title: 'Switch',
	component: Switch,
	argTypes: {
		className: { control: 'text' },
		disabled: { control: 'boolean' },
	},
} as Meta;

const Template: Story<React.ComponentPropsWithoutRef<typeof Switch>> = (
	args,
) => {
	const [checked, setChecked] = useState(false);
	return (
		<Switch
			{...args}
			checked={checked}
			onCheckedChange={(state) => setChecked(state)}
		/>
	);
};

// Default story
export const Default = Template.bind({});
Default.args = {};

// Disabled story
export const Disabled = Template.bind({});
Disabled.args = {
	disabled: true,
};

// Controlled component story
export const Controlled = () => {
	const [checked, setChecked] = useState(false);
	return (
		<div>
			<Switch checked={checked} onCheckedChange={(state) => setChecked(state)} />
			<p>The switch is</p>
			{checked ? (
				<Badge>checked</Badge>
			) : (
				<Badge variant="secondary">unchecked</Badge>
			)}
		</div>
	);
};
