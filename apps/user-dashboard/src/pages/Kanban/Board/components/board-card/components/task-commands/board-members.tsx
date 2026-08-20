import {
	handleApiError,
	useKanbanControllerUpdateBoardListCard,
} from '@esm-front/shared';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuLabel,
	DropdownMenuTrigger,
} from '@esm-front/shared-ui';
import type { BoardCardModel } from '@esm-front/shared/types';
import { Plus, User, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { queryClient } from '../../../../../../../main';
import useMembersStore from '../../../../store/useMembersData';
import BoardMember from './board-member';

type Props = {
	task: BoardCardModel;
	triggerVariant: 'quadrangle' | 'plus';
	className?: string;
};

export default function BoardMembers({
	task,
	triggerVariant,
	className,
}: Props) {
	const { t } = useTranslation();
	const { membersData } = useMembersStore();
	const [open, setOpen] = useState(false);

	const updateCardMembers = useKanbanControllerUpdateBoardListCard();

	const { currentMembers, availableMembers } = useMemo(() => {
		const current =
			membersData?.filter((member) => task.members.includes(member.id)) || [];
		const available =
			membersData?.filter((member) => !task.members.includes(member.id)) || [];
		return { currentMembers: current, availableMembers: available };
	}, [membersData, task.members]);

	const handleAddMember = (memberId: string) => {
		updateCardMembers.mutate(
			{
				id: task.id,
				data: {
					members: [...task.members, memberId],
					status: task.status,
					task_status: task.task_status,
				},
			},
			{
				onSuccess: () => {
					queryClient.invalidateQueries({
						queryKey: ['kanban/board'],
					});
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	const handleRemoveMember = (memberId: string) => {
		updateCardMembers.mutate(
			{
				id: task.id,
				data: {
					members: task.members.filter((member) => member !== memberId),
					status: task.status,
					task_status: task.task_status,
				},
			},
			{
				onSuccess: () => {
					queryClient.invalidateQueries({
						queryKey: ['kanban/board'],
					});
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	return (
		<div className={className}>
			<DropdownMenu onOpenChange={setOpen} open={open}>
				<DropdownMenuTrigger
					disabled={updateCardMembers.isPending}
					className={
						triggerVariant === 'quadrangle'
							? 'flex w-full items-center gap-2 rounded-md bg-secondary px-3 py-2 text-sm font-medium text-secondary-foreground transition-colors hover:brightness-90 disabled:opacity-50 disabled:pointer-events-none'
							: 'flex h-8 w-8 items-center justify-center rounded-sm bg-secondary text-secondary-foreground transition-colors hover:brightness-90 disabled:opacity-50'
					}
				>
					{triggerVariant === 'quadrangle' ? (
						<>
							<User className="w-4 h-4" />
							<span className="text-sm font-medium">{t("A'zolari")}</span>
						</>
					) : (
						<Plus className="w-4 h-4" />
					)}
				</DropdownMenuTrigger>

				<DropdownMenuContent
					side="bottom"
					className="w-72 rounded-lg p-0"
					onWheelCapture={(e) => e.stopPropagation()}
				>
					<div className="flex items-center justify-between px-3 py-2 border-b">
						<span className="font-semibold text-sm">{t("A'zolari")}</span>
						<button
							type="button"
							className="rounded p-1 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
							onClick={() => setOpen(false)}
						>
							<X className="w-4 h-4" />
						</button>
					</div>

					<DropdownMenuGroup className="max-h-72 overflow-y-auto p-1">
						{currentMembers.length > 0 && (
							<div>
								<DropdownMenuLabel className="text-xs text-muted-foreground uppercase tracking-wide px-2 py-1.5">
									{t("Biriktirilgan a'zolar")}
								</DropdownMenuLabel>
								{currentMembers.map((member) => (
									<BoardMember
										key={member.id}
										member={member}
										isCurrentMember
										isPending={updateCardMembers.isPending}
										handleAddMember={handleAddMember}
										handleRemoveMember={handleRemoveMember}
									/>
								))}
							</div>
						)}

						{availableMembers.length > 0 && (
							<div>
								<DropdownMenuLabel className="text-xs text-muted-foreground uppercase tracking-wide px-2 py-1.5">
									{t('Xodimlar')}
								</DropdownMenuLabel>
								{availableMembers.map((member) => (
									<BoardMember
										key={member.id}
										member={member}
										isCurrentMember={false}
										isPending={updateCardMembers.isPending}
										handleAddMember={handleAddMember}
										handleRemoveMember={handleRemoveMember}
									/>
								))}
							</div>
						)}
					</DropdownMenuGroup>
				</DropdownMenuContent>
			</DropdownMenu>
		</div>
	);
}
