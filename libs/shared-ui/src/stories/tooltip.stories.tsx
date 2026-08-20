import { TOOLTIP_DURATION } from '@esm-front/shared/variables';
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../ui/button';
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '../ui/tooltip';

const meta: Meta<typeof Tooltip> = {
	component: Tooltip,
	title: 'Tooltip',
	decorators: [
		(Story) => (
			<TooltipProvider delayDuration={TOOLTIP_DURATION}>
				<Story />
			</TooltipProvider>
		),
	],
};
export default meta;

type Story = StoryObj<typeof Tooltip>;

export const Default: Story = {
	render: () => (
		<Tooltip>
			<TooltipTrigger>
				<Button>Hover me</Button>
			</TooltipTrigger>
			<TooltipContent>This is a tooltip</TooltipContent>
		</Tooltip>
	),
};

export const PositionedTooltip: Story = {
	render: () => {
		const tooltipPositions: {
			side: 'top' | 'right' | 'bottom' | 'left';
			label: string;
			btnClass: string;
		}[] = [
			{ side: 'top', label: 'Top', btnClass: 'bg-green-500' },
			{ side: 'right', label: 'Right', btnClass: 'bg-red-500' },
			{ side: 'bottom', label: 'Bottom', btnClass: 'bg-yellow-500' },
			{ side: 'left', label: 'Left', btnClass: 'bg-purple-500' },
		];

		return (
			<div className="flex gap-4">
				{tooltipPositions.map(({ side, label, btnClass }) => (
					<Tooltip key={side}>
						<TooltipTrigger>
							<button
								type="button"
								className={`px-4 py-2 ${btnClass} rounded-md text-white`}
							>
								{label}
							</button>
						</TooltipTrigger>
						<TooltipContent side={side}>Tooltip on {label}</TooltipContent>
					</Tooltip>
				))}
			</div>
		);
	},
};

export const CustomStyledTooltip: Story = {
	render: () => (
		<Tooltip>
			<TooltipTrigger>
				<button
					type="button"
					className="rounded-md bg-gray-800 px-4 py-2 text-white"
				>
					Custom Tooltip
				</button>
			</TooltipTrigger>
			<TooltipContent className="border border-gray-600 bg-gray-900 text-white">
				Styled Tooltip
			</TooltipContent>
		</Tooltip>
	),
};

export const DelayedTooltip: Story = {
	render: () => (
		<Tooltip>
			<TooltipTrigger>
				<button
					type="button"
					className="rounded-md bg-indigo-500 px-4 py-2 text-white"
				>
					Hover after delay
				</button>
			</TooltipTrigger>
			<TooltipContent>
				This tooltip appears after a {TOOLTIP_DURATION}ms delay
			</TooltipContent>
		</Tooltip>
	),
};
