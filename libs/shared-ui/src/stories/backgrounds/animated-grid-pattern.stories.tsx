import type { Meta, StoryObj } from '@storybook/react';
import { AnimatedGridPattern } from '../../ui/backgrounds/animated-grid-pattern';

const meta: Meta<typeof AnimatedGridPattern> = {
	title: 'AnimatedGridPattern',
	component: AnimatedGridPattern,
};

export default meta;
type Story = StoryObj<typeof AnimatedGridPattern>;

// Default story
export const Default: Story = {
	render: () => (
		<AnimatedGridPattern
			numSquares={30}
			maxOpacity={0.1}
			duration={3}
			repeatDelay={1}
			className="inset-x-0 inset-y-[-30%] h-full skew-y-12 [mask-image:radial-gradient(500px_circle_at_center,white,transparent)]"
		/>
	),
};
