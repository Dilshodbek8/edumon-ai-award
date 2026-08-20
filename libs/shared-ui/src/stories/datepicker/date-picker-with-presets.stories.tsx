import type { Meta, StoryObj } from '@storybook/react';
import { RangePickerWithPresets } from '../../ui/date-picker/advanced-date-picker-range';

// Define the default export to configure the Storybook for this component
const meta: Meta<typeof RangePickerWithPresets> = {
	title: 'RangePickerWithPresets',
	component: RangePickerWithPresets,
	argTypes: {
		onUpdate: { action: 'onUpdate' },
		initialDateFrom: { control: 'date' },
		initialDateTo: { control: 'date' },
		removeRangeOnQuery: { control: 'boolean' },
		resetToDefaultRange: { control: 'boolean' },
		className: { control: 'text' },
		popoverPlacement: {
			control: {
				type: 'radio',
				options: ['top', 'bottom', 'left', 'right'],
			},
		},
	},
};

export default meta;

type Story = StoryObj<typeof RangePickerWithPresets>;

// Template for the Story
const Template: Story = {
	render: (args) => (
		<div style={{ width: '300px' }}>
			<RangePickerWithPresets {...args} />
		</div>
	),
};

// Default range picker with presets story
export const Default: Story = {
	...Template,
	args: {
		initialDateFrom: new Date('2023-01-01'),
		initialDateTo: new Date('2023-01-31'),
		popoverPlacement: 'bottom',
		resetToDefaultRange: false,
	},
};

// Range picker with reset to default range
export const WithResetToDefaultRange: Story = {
	...Template,
	args: {
		initialDateFrom: new Date('2023-01-01'),
		initialDateTo: new Date('2023-02-01'),
		resetToDefaultRange: true,
		onUpdate: ({ range }) => alert(range),
	},
};

// Range picker with remove range on query
export const WithRemoveRangeOnQuery: Story = {
	...Template,
	args: {
		initialDateFrom: new Date('2023-01-01'),
		initialDateTo: new Date('2023-02-01'),
		removeRangeOnQuery: true,
	},
};

// Range picker with custom className
export const WithCustomClassName: Story = {
	...Template,
	args: {
		initialDateFrom: new Date('2023-02-01'),
		initialDateTo: new Date('2023-02-28'),
		className: 'bg-gray-100 p-2 rounded-md border',
	},
};

// Range picker with no range selected
export const NoRangeSelected: Story = {
	...Template,
	args: {
		initialDateFrom: undefined,
		initialDateTo: undefined,
		onUpdate: ({ range }) => alert(range),
	},
};
