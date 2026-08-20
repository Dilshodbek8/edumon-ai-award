import { ChevronDown } from 'lucide-react';
import { Button } from '../../button';
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from '../../collapsible';

export function CollapsibleYear({
	title,
	children,
	open,
}: {
	title: string;
	children: React.ReactNode;
	open?: boolean;
}) {
	return (
		<Collapsible
			className="border-t border-border px-2 py-1.5"
			defaultOpen={open}
			itemType="year"
		>
			<CollapsibleTrigger asChild>
				<Button
					className="flex w-full justify-start gap-2 text-sm font-medium hover:bg-transparent [&[data-state=open]>svg]:rotate-180"
					variant="ghost"
					size="md"
				>
					<ChevronDown
						size={16}
						strokeWidth={2}
						className="shrink-0 text-muted-foreground/80 transition-transform duration-200"
						aria-hidden="true"
					/>
					{title}
				</Button>
			</CollapsibleTrigger>
			<CollapsibleContent className="overflow-hidden px-3 py-1 text-sm transition-all data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
				{children}
			</CollapsibleContent>
		</Collapsible>
	);
}
