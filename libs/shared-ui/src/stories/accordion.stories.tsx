import type { Meta, StoryObj } from '@storybook/react';

import { Contrast, Palette, Zap } from 'lucide-react';
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from '../ui/accordion';

/**
 * A vertically stacked set of interactive headings that each reveal a section
 * of content.
 */
const meta = {
	title: 'Accordion',
	component: Accordion,
	tags: ['autodocs'],
	argTypes: {
		type: {
			options: ['single', 'multiple'],
			control: { type: 'radio' },
		},
	},
	args: {
		type: 'single',
		collapsible: true,
	},
	render: (args) => (
		<Accordion {...args}>
			<AccordionItem value="item-1">
				<AccordionTrigger>Is it accessible?</AccordionTrigger>
				<AccordionContent>
					Yes. It adheres to the WAI-ARIA design pattern.
				</AccordionContent>
			</AccordionItem>
			<AccordionItem value="item-2">
				<AccordionTrigger>Is it styled?</AccordionTrigger>
				<AccordionContent>
					Yes. It comes with default styles that matches the other components'
					aesthetic.
				</AccordionContent>
			</AccordionItem>
			<AccordionItem value="item-3">
				<AccordionTrigger>Is it animated?</AccordionTrigger>
				<AccordionContent>
					Yes. It's animated by default, but you can disable it if you prefer.
				</AccordionContent>
			</AccordionItem>
		</Accordion>
	),
} satisfies Meta<typeof Accordion>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * The default behavior of the accordion allows only one item to be open.
 */
export const Default: Story = {};

const items = [
	{
		title: 'Is it accessible?',
		content: 'Yes. It adheres to the WAI-ARIA design pattern.',
		icon: Contrast,
	},
	{
		title: 'Is it styled?',
		content:
			"Yes. It comes with default styles that matches the other components' aesthetic.",
		icon: Palette,
	},
	{
		title: 'Is it animated?',
		content:
			"Yes. It's animated by default, but you can disable it if you prefer.",
		icon: Zap,
	},
];

export const MediaContent: Story = {
	render: () => (
		<Accordion
			defaultValue="item-0"
			type="single"
			collapsible
			className="my-4 w-full"
		>
			{items.map(({ title, content, icon: Icon }, index) => (
				<AccordionItem key={index} value={`item-${index}`}>
					<AccordionTrigger>
						<div className="flex items-start gap-3">
							<Icon />
							{title}
						</div>
					</AccordionTrigger>
					<AccordionContent>
						{content}
						<div className="mt-4 w-full aspect-[18/9] bg-muted rounded-xl" />
					</AccordionContent>
				</AccordionItem>
			))}
		</Accordion>
	),
};
