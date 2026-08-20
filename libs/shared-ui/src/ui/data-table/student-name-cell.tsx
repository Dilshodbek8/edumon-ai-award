import { MinusIcon } from 'lucide-react';
import type { FC } from 'react';

interface StudentNameCellProps {
	firstName?: string | null;
	lastName?: string | null;
}

export const StudentNameCell: FC<StudentNameCellProps> = ({
	firstName,
	lastName,
}) => {
	if (!firstName && !lastName) {
		return <MinusIcon className="text-muted-foreground/40" />;
	}

	const initials = `${firstName?.charAt(0) ?? ''}${lastName?.charAt(0) ?? ''}`;

	return (
		<div className="flex items-center gap-2.5">
			<div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 text-[10px] font-bold uppercase text-slate-600 dark:from-slate-800 dark:to-slate-700 dark:text-slate-300">
				{initials}
			</div>
			<span className="truncate text-sm font-medium">
				{firstName} {lastName}
			</span>
		</div>
	);
};
