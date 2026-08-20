import { ListStatus } from '@esm-front/shared';
import {
	Badge,
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTrigger,
} from '@esm-front/shared-ui';
import type { BoardCardModel } from '@esm-front/shared/types';
import { Archive } from 'lucide-react';
import { memo, type ReactNode, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import TaskMembersList from '../assigned-people';
import TaskDeadline from '../deadline-tracker';
import TaskDiscardActions from '../discard-actions';
import TaskLabelColors, { LabelsDropdown } from '../label-palette';
import BoardMembers from '../task-commands/board-members';
import TaskDescriptionEditor from './card-summary';
import TaskTitle from './task-name';

type Props = {
	task: BoardCardModel;
	children: ReactNode;
};

function TaskDetailsModalComponent({ task, children }: Props) {
	const [open, setOpen] = useState(false);
	const { t } = useTranslation();
	const [taskId, setTaskId] = useQueryState('task_id', parseAsString);

	// Open task details modal if task id is present in query params
	useEffect(() => {
		if (taskId === task.id) {
			setOpen(true);
		}
	}, []);

	const isArchived = task.status === ListStatus.ARCHIVED;

	function handleModalClose(modalState: boolean) {
		setOpen(modalState);
		setTaskId(null);
	}

	return (
		<Dialog open={open} onOpenChange={handleModalClose}>
			<DialogTrigger asChild>{children}</DialogTrigger>
			<DialogContent
				onOpenAutoFocus={(event) => event.preventDefault()}
				style={{ pointerEvents: 'auto' }}
				className="flex flex-col items-start justify-start gap-2 max-w-2xl lg:max-w-screen-md h-[80%] w-full lg:p-7 overflow-hidden overflow-y-auto no-scrollbar p-4"
			>
				<DialogHeader className="flex flex-col items-start gap-3 p-4 w-full rounded-lg">
					{isArchived && (
						<div className="flex items-center gap-2 w-full bg-gray-50 text-gray-600 px-3 py-2 rounded-md border border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600">
							<Archive className="h-4 w-4 text-gray-500" />
							<span className="text-sm font-medium">
								{t("Arxivlangan ma'lumotlar")}
							</span>
							<Badge
								variant="outline"
								className="ml-auto bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 text-xs"
							>
								{t('Arxivlangan')}
							</Badge>
						</div>
					)}
					<div className="w-full">
						<TaskTitle task={task} />
					</div>
				</DialogHeader>

				<div className="flex items-start justify-start gap-2 w-full flex-col md:flex-row">
					<div className="w-full flex flex-col gap-2 col-span-5">
						<div className="flex items-start pl-8 mb-3 flex-wrap gap-x-10 gap-y-3">
							<TaskMembersList task={task} />
							<TaskLabelColors task={task} />
							<TaskDeadline task={task} variantTrigger="description" />
						</div>
						<TaskDescriptionEditor task={task} />
					</div>
					<div className="w-full col-span-2">
						<ul className="w-full lg:flex lg:flex-col gap-2 grid md:grid-cols-2 lg:grid-cols-3 sm:grid-cols-2 grid-cols-1">
							<li className="w-full">
								<BoardMembers task={task} triggerVariant="quadrangle" />
							</li>
							<li className="w-full">
								<TaskDeadline task={task} variantTrigger="quadrangle" />
							</li>
							<li className="w-full">
								<LabelsDropdown variantTrigger="quadrangle" task={task} />
							</li>
							<li className="w-full">
								<TaskDiscardActions task={task} setTaskModalOpen={setOpen} />
							</li>
						</ul>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
}
const TaskDetailsModal = memo(TaskDetailsModalComponent);

export default TaskDetailsModal;
