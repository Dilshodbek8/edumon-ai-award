import type { Meta, StoryFn } from '@storybook/react';
import { Lens, type LensProps } from '../ui/lens';

export default {
	title: 'Lens',
	component: Lens,
	decorators: [
		(Story) => (
			<div className="flex h-screen items-center justify-center bg-gray-100 p-6">
				<div className="relative h-96 w-96 border border-gray-300">
					<Story />
				</div>
			</div>
		),
	],
	argTypes: {
		zoomFactor: { control: 'number' },
		lensSize: { control: 'number' },
		isStatic: { control: 'boolean' },
		position: { control: 'object' },
		hovering: { control: 'boolean' },
	},
} as Meta;

const Template: StoryFn<LensProps> = (args) => (
	<Lens {...args}>
		<img
			src={'https://picsum.photos/seed/picsum/200/300'}
			alt="Placeholder"
			className="h-full w-full object-cover"
		/>
	</Lens>
);

export const DynamicLens = Template.bind({});
DynamicLens.args = {
	zoomFactor: 2,
	lensSize: 150,
	isStatic: false,
};

export const StaticLens = Template.bind({});
StaticLens.args = {
	zoomFactor: 2,
	lensSize: 150,
	isStatic: true,
	position: { x: 200, y: 150 },
};

export const LargeLens = Template.bind({});
LargeLens.args = {
	zoomFactor: 1.8,
	lensSize: 300,
	isStatic: false,
};
