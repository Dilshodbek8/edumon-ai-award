import * as SliderPrimitive from '@radix-ui/react-slider';
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { cn } from '../lib/utils';
import { Badge } from '../ui';
import { Slider } from '../ui/slider';

type SliderProps = React.ComponentProps<typeof Slider>;

const meta = {
	title: 'Slider',
	component: (props) => (
		<Slider
			defaultValue={[50]}
			max={100}
			step={1}
			className={cn('w-[60%]', props.className)}
			{...props}
		/>
	),
} satisfies Meta<SliderProps>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
	args: {},
};

export const Marks: Story = {
	render: () => {
		const ramExpansions = ['4GB', '6GB', '8GB'];
		return (
			<div className="w-full max-w-sm">
				<Slider defaultValue={[1]} max={2} step={1} />
				<div className="mt-2 -mx-1.5 flex items-center justify-between text-muted-foreground text-xs">
					{ramExpansions.map((expansion) => (
						<span key={expansion}>{expansion}</span>
					))}
				</div>
			</div>
		);
	},
};

export const StickyLabel: Story = {
	render: () => {
		const [progress, setProgress] = useState([30]);
		return (
			<div className="relative w-full flex flex-col items-center max-w-sm">
				<SliderPrimitive.Root
					defaultValue={progress}
					max={100}
					step={1}
					onValueChange={setProgress}
					className="relative flex w-full touch-none select-none items-center"
				>
					<SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-primary/20">
						<SliderPrimitive.Range className="absolute h-full bg-primary" />
					</SliderPrimitive.Track>
					<SliderPrimitive.Thumb className="block h-4 w-4 rounded-full border border-primary/50 bg-background shadow transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50">
						<Badge className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 -top-4">
							{progress[0]}%
						</Badge>
					</SliderPrimitive.Thumb>
				</SliderPrimitive.Root>
			</div>
		);
	},

	parameters: {
		layout: 'centered',
	},
};
