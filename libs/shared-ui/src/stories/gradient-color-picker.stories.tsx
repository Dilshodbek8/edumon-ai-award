import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { GradientColorPicker } from '../ui/gradient-color-picker';

// Define the meta information for the story
export default {
	title: 'GradientColorPicker',
	component: GradientColorPicker,
	parameters: {
		layout: 'centered',
	},
} as Meta<typeof GradientColorPicker>;

type Story = StoryObj<typeof GradientColorPicker>;

function Controlled() {
	const [background, setBackground] = useState<string | undefined>(undefined);

	return (
		<GradientColorPicker
			background={background as string}
			setBackground={setBackground}
			popoverPlacement="bottom"
		/>
	);
}

// Default story for the GradientColorPicker component
export const WithDefaultBackground: Story = {
	args: {
		background: '#FF0000',
		setBackground: (background) => {
			alert(`Selected color: ${background}`);
		},
		popoverPlacement: 'bottom',
	},
};

export const UsageWithState: Story = {
	render: () => <Controlled />,
};
