import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import type { Meta, StoryObj } from '@storybook/react';
import { CircleCheck, Ruler, Smile, SwatchBook } from 'lucide-react';
import { Checkbox } from '../ui/checkbox';

const meta = {
	title: 'Checkbox',
	component: Checkbox,
	parameters: {
		layout: 'centered',
	},
	argTypes: {
		checked: {
			control: 'boolean',
		},
		disabled: {
			control: 'boolean',
		},
		className: {
			control: 'text',
		},
		onChange: { action: 'onChange' },
	},
	decorators: [
		(Story) => (
			<div style={{ display: 'flex', flexDirection: 'column' }}>
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof Checkbox>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
	args: {},
};

const options = [
	{
		label: 'Colors',
		value: 'colors',
		icon: SwatchBook,
		defaultChecked: true,
	},
	{
		label: 'Emojis',
		value: 'emojis',
		icon: Smile,
	},
	{
		label: 'Spacing',
		value: 'spacing',
		icon: Ruler,
	},
];

export const CheckboxCard: Story = {
	render: () => (
		<div className="w-full max-w-sm grid grid-cols-3 gap-3">
			{options.map((option) => (
				<CheckboxPrimitive.Root
					key={option.value}
					defaultChecked={option.defaultChecked}
					className="relative ring-[1px] ring-border rounded-lg px-4 py-3 text-start text-muted-foreground data-[state=checked]:ring-2 data-[state=checked]:ring-primary data-[state=checked]:text-primary"
				>
					<option.icon className="mb-3" />
					<span className="font-medium tracking-tight">{option.label}</span>
					<CheckboxPrimitive.Indicator className="absolute top-2 right-2">
						<CircleCheck className="fill-primary text-primary-foreground" />
					</CheckboxPrimitive.Indicator>
				</CheckboxPrimitive.Root>
			))}
		</div>
	),
};
