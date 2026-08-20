import { Dialog, DialogContent, DialogTrigger } from '@esm-front/shared-ui';
import { parseAsString, useQueryState } from 'nuqs';
import type { ReactNode } from 'react';

interface Props {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	dialogTrigger?: ReactNode;
	children?: ReactNode;
}

export default function BoardDialog({
	open,
	onOpenChange,
	dialogTrigger,
	children,
}: Props) {
	const [, setId] = useQueryState('id', parseAsString);

	function onDialogOpenChange(open: boolean) {
		if (!open) {
			setId(null);
		}
		onOpenChange(open);
	}

	return (
		<Dialog open={open} onOpenChange={onDialogOpenChange}>
			<DialogTrigger
				asChild
				className="h-32 bg-background border-2 rounded-md hover:opacity-75"
			>
				{dialogTrigger}
			</DialogTrigger>
			<DialogContent className="sm:max-w-md">{children}</DialogContent>
		</Dialog>
	);
}
