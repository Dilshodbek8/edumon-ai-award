import { MinusIcon, PlusIcon } from 'lucide-react';
import tinycolor from 'tinycolor2';
import { cn } from '../../lib';
import { Badge } from '../badge';

export const renderStudentTags = () => {
	const renderTags = (
		tags: Array<{ id: string; tagName: string; color: string }> | undefined,
	) => {
		// Check if array is empty OR contains null/undefined values
		if (!tags?.length || tags.some((tag) => tag == null)) {
			return <MinusIcon className="h-5 w-5" />;
		}

		const hasMoreTags = tags.length >= 2;
		const displayedTags = hasMoreTags ? tags.slice(0, 2) : tags;

		return (
			<div className="flex flex-wrap gap-1">
				{displayedTags.map((tag) => {
					const isLightColor = tinycolor(tag?.color).isLight();
					return (
						<Badge
							key={tag?.id}
							style={{ background: tag?.color }}
							className={cn('m-1', isLightColor ? 'text-black' : 'text-white')}
						>
							{tag?.tagName}
						</Badge>
					);
				})}
				{tags.length - 2 > 0 && (
					<Badge
						variant="outline"
						className="mt-1 h-max bg-lavender text-black text-xs"
					>
						<PlusIcon className="h-4 w-4" />
						{tags?.length - 2}
					</Badge>
				)}
			</div>
		);
	};

	return {
		renderTags,
	};
};
