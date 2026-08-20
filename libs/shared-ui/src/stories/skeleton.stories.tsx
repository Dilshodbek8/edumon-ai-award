import type { Meta, StoryObj } from '@storybook/react';
import { Skeleton } from '../ui/skeleton';

const meta = {
	title: 'Skeleton',
	component: Skeleton,
	parameters: {
		layout: 'centered',
	},
} satisfies Meta<typeof Skeleton>;

export default meta;

type Story = StoryObj<typeof Skeleton>;

export const Default: Story = {
	args: {
		className: 'w-20 h-20',
	},
};

export const Circle: Story = {
	args: {
		className: 'w-20 h-20 rounded-full',
	},
};

export const SkeletonCard = () => {
	return (
		<div className="flex space-x-4">
			<Skeleton className="h-20 w-20 rounded-md" />
			<div className="space-y-2">
				<Skeleton className="h-4 w-40" />
				<Skeleton className="h-4 w-32" />
				<Skeleton className="h-4 w-20" />
			</div>
		</div>
	);
};

export const YoutubeSkeleton = () => {
	return (
		<div className="flex space-x-4">
			<Skeleton className="h-20 w-20 animate-pulse rounded-md bg-gray-300 dark:bg-gray-700" />
			<div className="space-y-2">
				<Skeleton className="h-4 w-40 animate-pulse bg-gray-300 dark:bg-gray-700" />
				<Skeleton className="h-4 w-32 animate-pulse bg-gray-300 dark:bg-gray-700" />
				<Skeleton className="h-4 w-20 animate-pulse bg-gray-300 dark:bg-gray-700" />
			</div>
		</div>
	);
};
