import type { Meta, StoryObj } from '@storybook/react';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';

import { BookIcon, GiftIcon, HeartIcon } from 'lucide-react';
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '../ui/tooltip';

/**
 * A set of layered sections of content—known as tab panels—that are displayed
 * one at a time.
 */
const meta = {
	title: 'Tabs',
	component: Tabs,
	tags: ['autodocs'],
	argTypes: {},
	args: {
		defaultValue: 'account',
		className: 'w-96',
	},
	render: (args) => (
		<Tabs {...args}>
			<TabsList className="grid grid-cols-2">
				<TabsTrigger value="account">Account</TabsTrigger>
				<TabsTrigger value="password">Password</TabsTrigger>
			</TabsList>
			<TabsContent value="account">Make changes to your account here.</TabsContent>
			<TabsContent value="password">Change your password here.</TabsContent>
		</Tabs>
	),
	parameters: {
		layout: 'centered',
	},
} satisfies Meta<typeof Tabs>;

export default meta;

const tabs = [
	{
		name: 'Explore',
		value: 'explore',
		icon: BookIcon,
		content: (
			<>
				Discover <span className="text-foreground font-semibold">fresh ideas</span>,
				trending topics, and hidden gems curated just for you. Start exploring and
				let your curiosity lead the way!
			</>
		),
	},
	{
		name: 'Favorites',
		value: 'favorites',
		icon: HeartIcon,
		content: (
			<>
				All your <span className="text-foreground font-semibold">favorites</span>{' '}
				are saved here. Revisit articles, collections, and moments you love, any
				time you want a little inspiration.
			</>
		),
	},
	{
		name: 'Surprise Me',
		value: 'surprise',
		icon: GiftIcon,
		content: (
			<>
				<span className="text-foreground font-semibold">Surprise!</span> Here&apos;s
				something unexpected—a fun fact, a quirky tip, or a daily challenge. Come
				back for a new surprise every day!
			</>
		),
	},
];

type Story = StoryObj<typeof meta>;

/**
 * Icon-only vertical tabs
Space-efficient sidebar with tooltips for navigation:
 */
export const Default: Story = {
	args: {
		defaultValue: 'explore',
		className: 'w-96',
	},
	render: () => {
		return (
			<div className="w-full max-w-md p-6">
				<TooltipProvider>
					<Tabs defaultValue="explore" className="flex-row gap-4">
						<TabsList className="h-full flex-col gap-2">
							{tabs.map(({ icon: Icon, name, value }) => (
								<Tooltip key={value}>
									<TooltipTrigger asChild>
										<span>
											<TabsTrigger
												value={value}
												className="flex w-full flex-col items-center gap-1"
												aria-label="tab-trigger"
											>
												<Icon />
											</TabsTrigger>
										</span>
									</TooltipTrigger>
									<TooltipContent className="px-2 py-1 text-xs" side="left">
										{name}
									</TooltipContent>
								</Tooltip>
							))}
						</TabsList>
						{tabs.map((tab) => (
							<TabsContent key={tab.value} value={tab.value} className="ml-6">
								<div className="min-h-[100px] flex items-start">
									<p className="text-muted-foreground text-sm">{tab.content}</p>
								</div>
							</TabsContent>
						))}
					</Tabs>
				</TooltipProvider>
			</div>
		);
	},
};
