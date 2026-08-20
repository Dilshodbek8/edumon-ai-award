import {
	handleApiError,
	useKanbanControllerUpdateBoardListCard,
} from '@esm-front/shared';
import {
	Button,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuTrigger,
} from '@esm-front/shared-ui';
import type { BoardCardModel, StaffType } from '@esm-front/shared/types';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

type MembersDropdownProps = {
	employeeInfo: StaffType;
	members: string[];
	task: BoardCardModel;
};

export default function CardMembersDropdown({
	employeeInfo,
	members,
	task,
}: MembersDropdownProps) {
	const [open, setOpen] = useState(false);
	const taskId = task?.id;
	const queryClient = useQueryClient();
	const { t } = useTranslation();

	const updateCardMembers = useKanbanControllerUpdateBoardListCard({
		mutation: {
			onSuccess: () => {
				queryClient.invalidateQueries({
					queryKey: ['kanban/board'],
				});
			},
			onError: (err) => handleApiError(err),
		},
	});

	const exclusion = () => {
		updateCardMembers.mutate({
			id: taskId,
			data: {
				members: members.filter((member) => member !== employeeInfo.id),
				status: task?.status,
				task_status: task?.task_status,
			},
		});
	};

	return (
		<DropdownMenu onOpenChange={setOpen} open={open}>
			<DropdownMenuTrigger>
				<div className="flex gap-2 items-center">
					<div className="w-7 h-7 bg-orange-400 flex items-center justify-center rounded-sm">
						<span className="text-black font-semibold">
							{employeeInfo.last_name[0]}
							{employeeInfo.first_name[0]}
						</span>
					</div>
				</div>
			</DropdownMenuTrigger>
			<DropdownMenuContent className="p-0 min-w-40 w-full max-w-60 border-none shadow-lg">
				<div className="flex flex-col gap-2 w-full">
					<div className="flex gap-2 items-center bg-blue-500 p-2 pt-3 pb-0">
						<div className="w-10 h-10 bg-orange-400 flex items-center justify-center rounded-sm relative top-2">
							{!employeeInfo.photo && (
								<span className="text-foreground font-semibold">
									{employeeInfo.last_name[0]}
									{employeeInfo.first_name[0]}
								</span>
							)}
						</div>
						<div className="flex flex-col gap-1">
							<span>
								{employeeInfo.last_name} {employeeInfo.first_name}
							</span>
						</div>
					</div>
					<div className="p-2 w-full">
						<Button
							variant={'destructive'}
							className="p-1 w-full"
							onClick={exclusion}
						>
							{t('Chetlatish')}
						</Button>
					</div>
				</div>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
