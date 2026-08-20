import type { ReactNode } from 'react';

export function CardListSection({
	label,
	content,
}: {
	label: string;
	content: ReactNode;
}) {
	return (
		<li className="flex items-center justify-between gap-2 space-y-1 rounded text-sm max-[450px]:text-xs font-medium">
			<div className="text-muted-foreground">{label}</div>
			<div className="truncate max-w-80 pb-1 font-semibold">{content}</div>
		</li>
	);
}
