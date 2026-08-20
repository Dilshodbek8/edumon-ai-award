import { cn, DropdownMenuItem } from '@esm-front/shared-ui';
import type { StaffType } from '@esm-front/shared/types';
import { Check, Plus } from 'lucide-react';

interface Props {
	readonly isCurrentMember: boolean;
	readonly member: StaffType;
	readonly isPending?: boolean;
	readonly handleAddMember: (memberId: string) => void;
	readonly handleRemoveMember: (memberId: string) => void;
}

export default function BoardMember({
	member,
	isCurrentMember,
	isPending,
	handleAddMember,
	handleRemoveMember,
}: Props) {
	const initials = `${member.last_name?.[0] ?? ''}${member.first_name?.[0] ?? ''}`;

	return (
		<DropdownMenuItem
			className={cn(
				'flex items-center gap-2.5 rounded-md px-2 py-1.5 cursor-pointer',
				isPending && 'opacity-50 pointer-events-none',
			)}
			onSelect={(e) => {
				e.preventDefault();
				if (isCurrentMember) {
					handleRemoveMember(member.id);
				} else {
					handleAddMember(member.id);
				}
			}}
		>
			<div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-orange-500 text-xs font-bold text-white">
				{initials}
			</div>
			<span className="flex-1 truncate text-sm">
				{member.last_name} {member.first_name}
			</span>
			{isCurrentMember ? (
				<Check className="h-4 w-4 shrink-0 text-primary" />
			) : (
				<Plus className="h-4 w-4 shrink-0 text-muted-foreground" />
			)}
		</DropdownMenuItem>
	);
}
