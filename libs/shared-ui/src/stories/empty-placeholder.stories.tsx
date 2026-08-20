import type { Meta, StoryObj } from '@storybook/react';
import { SmileIcon } from 'lucide-react';
import { EmptyPlaceholder } from '../ui/empty-placeholder';

const meta: Meta<typeof EmptyPlaceholder> = {
	title: 'EmptyPlaceholder',
	component: EmptyPlaceholder,
};

export default meta;

type Story = StoryObj<typeof EmptyPlaceholder>;

export const Basic: Story = {
	args: {
		children: (
			<>
				<EmptyPlaceholder.Icon icon={<SmileIcon />} />
				<EmptyPlaceholder.Title>No Data Available</EmptyPlaceholder.Title>
				<EmptyPlaceholder.Description>
					There is currently no data to display. Please check back later.
				</EmptyPlaceholder.Description>
			</>
		),
	},
};

export const WithButton: Story = {
	args: {
		children: (
			<>
				<EmptyPlaceholder.Icon icon={<SmileIcon />} />
				<EmptyPlaceholder.Title>No Data Available</EmptyPlaceholder.Title>
				<EmptyPlaceholder.Description>
					There is currently no data to display. Please check back later.
				</EmptyPlaceholder.Description>
				<EmptyPlaceholder.Btn onClick={() => alert('Button clicked!')}>
					Reload Data
				</EmptyPlaceholder.Btn>
			</>
		),
	},
};

export const CustomStyling: Story = {
	args: {
		children: (
			<>
				<EmptyPlaceholder.Icon icon={<SmileIcon />} />
				<EmptyPlaceholder.Title className="text-blue-500">
					No Data Available
				</EmptyPlaceholder.Title>
				<EmptyPlaceholder.Description className="text-blue-400">
					There is currently no data to display. Please check back later.
				</EmptyPlaceholder.Description>
			</>
		),
	},
};
