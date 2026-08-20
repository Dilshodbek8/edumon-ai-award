import { ChevronDown } from 'lucide-react';
import { Button } from '../../button';

export function CaptionLabel({
	children,
	isYearView,
	setIsYearView,
}: {
	isYearView: boolean;
	setIsYearView: React.Dispatch<React.SetStateAction<boolean>>;
} & React.HTMLAttributes<HTMLSpanElement>) {
	return (
		<Button
			className="-ms-2 flex items-center gap-2 text-sm font-medium hover:bg-transparent data-[state=open]:text-muted-foreground/80 [&[data-state=open]>svg]:rotate-180"
			variant="ghost"
			size="md"
			onClick={() => setIsYearView((prev) => !prev)}
			data-state={isYearView ? 'open' : 'closed'}
		>
			{children}
			<ChevronDown
				size={16}
				strokeWidth={2}
				className="shrink-0 text-muted-foreground/80 transition-transform duration-200"
				aria-hidden="true"
			/>
		</Button>
	);
}
