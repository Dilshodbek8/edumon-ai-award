import type { BoardCardModel, StaffType } from '@esm-front/shared/types';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useMembersStore from '../../../../store/useMembersData';
import Members from '../task-commands/board-members';
import CardMembersDropdown from './card-members-dropdown';

type Props = {
	task: BoardCardModel;
};

export default function TaskMembersList({ task }: Props) {
	const { membersData } = useMembersStore();
	const [taskMembers, setTaskMembers] = useState<Array<StaffType>>();

	const { t } = useTranslation();

	useEffect(() => {
		// Check if task and membersData are defined before proceeding
		if (!task?.members || !membersData?.length) return;

		setTaskMembers(
			task.members
				.map((memberId) => membersData.find((member) => member.id === memberId))
				.filter(Boolean) as Array<StaffType>,
		);
	}, [task, membersData]);

	if (!taskMembers?.length) return null;

	return (
		<div className="flex flex-col gap-2 max-w-60">
			<h3 className="text-sm font-medium">{t("A'zolari")}</h3>
			<div className="flex items-center justify-start gap-1 w-full">
				<div className="flex items-center justify-start gap-1 max-w-full overflow-auto">
					{taskMembers?.map((member) => {
						return (
							<CardMembersDropdown
								task={task}
								members={task.members}
								employeeInfo={member}
								key={`${member.id}-member-q`}
							/>
						);
					})}
				</div>
				<Members task={task} triggerVariant="plus" className="sticky right-0" />
			</div>
		</div>
	);
}

type TaskPreviewUserListPropsType = {
	task: BoardCardModel;
};

export function TaskPreviewUserList(props: TaskPreviewUserListPropsType) {
	const { task } = props;

	const { membersData } = useMembersStore();
	const [taskMembers, setTaskMembers] = useState<Array<StaffType>>([]);

	useEffect(() => {
		if (!task?.members || !membersData?.length) return;

		setTaskMembers([
			...(task.members
				.map((memberId) => membersData.find((member) => member.id === memberId))
				.filter(Boolean) as Array<StaffType>),
		]);
	}, [task, membersData]);

	if (!taskMembers?.length) return null;

	return (
		<div className={'flex items-center gap-1 flex-wrap justify-end'}>
			{taskMembers?.map((member) => {
				return (
					<div
						className="w-5 h-5 bg-orange-400 flex items-center justify-center rounded-full"
						key={`${member.id}-task-preview-user-list`}
					>
						{!member.photo && (
							<span className="text-black text-xs">
								{member.last_name[0]}
								{member.first_name[0]}
							</span>
						)}
					</div>
				);
			})}
		</div>
	);
}
