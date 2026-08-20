import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { SearchInputComponent } from '../ui/search-input';

const meta: Meta<typeof SearchInputComponent> = {
	title: 'SearchInput',
	component: SearchInputComponent,
	tags: ['autodocs'],
	argTypes: {
		iconProps: {
			control: { type: 'object' },
			description: 'Flags to display the search icon on the left and/or right.',
			defaultValue: { left: false, right: true },
		},
		placeholder: {
			control: { type: 'text' },
			description: 'Placeholder text for the search input.',
			defaultValue: 'Search',
		},
	},
	parameters: {
		docs: {
			description: {
				component:
					'A customizable search input component with optional left/right icons, supporting both controlled and uncontrolled usages.',
			},
		},
	},
};

export default meta;
type Story = StoryObj<typeof SearchInputComponent>;

/** Controlled usage example with state management */
export const Controlled: Story = {
	render: (args) => {
		const [value, setValue] = useState('');
		return (
			<SearchInputComponent
				{...args}
				value={value}
				onChange={(e) => setValue(e.target.value)}
			/>
		);
	},
	args: {
		iconProps: { left: true, right: true },
		placeholder: 'Type to search...',
	},
};

/** Uncontrolled usage example */
export const Uncontrolled: Story = {
	render: (args) => <SearchInputComponent {...args} />,
	args: {
		iconProps: { left: true, right: true },
		placeholder: 'Search here...',
	},
};
