import type { Meta, StoryObj } from '@storybook/react';
import { CalendarDays } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Button } from '../ui/button';
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from '../ui/hover-card';

const meta = {
	title: 'HoverCard',
	component: () => (
		<HoverCard>
			<HoverCardTrigger asChild>
				<Button variant="link">@nextjs</Button>
			</HoverCardTrigger>
			<HoverCardContent className="w-80">
				<div className="flex justify-between space-x-4">
					<Avatar>
						<AvatarImage src="https://github.com/vercel.png" />
						<AvatarFallback>VC</AvatarFallback>
					</Avatar>
					<div className="space-y-1">
						<h4 className="font-medium text-sm">@nextjs</h4>
						<p className="text-sm">
							The React Framework – created and maintained by @vercel.
						</p>
						<div className="flex items-center pt-2">
							<CalendarDays className="mr-1 h-4 w-4 opacity-70" />
							&nbsp;
							<span className="text-muted-foreground text-xs">
								Joined December 2021
							</span>
						</div>
					</div>
				</div>
			</HoverCardContent>
		</HoverCard>
	),
	parameters: {
		layout: 'centered',
	},
} satisfies Meta<{}>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HoverCardDemo: Story = {
	args: {},
};
