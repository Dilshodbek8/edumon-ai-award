import type { BoardCardModel } from '@esm-front/shared/types';
import TaskDeadline from '../deadline-tracker';
import TaskDiscardActions from '../discard-actions';
import { LabelsDropdown } from '../label-palette';
import BoardMembers from './board-members';

type Props = {
	readonly task: BoardCardModel;
	readonly setTaskModalOpen: (value: boolean) => void;
};

export default function ActionList({ task, setTaskModalOpen }: Props) {
	return (
		<div className="w-full col-span-2">
			<ul className="w-full lg:flex lg:flex-col gap-2 grid grid-cols-3">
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
					<TaskDiscardActions task={task} setTaskModalOpen={setTaskModalOpen} />
				</li>
			</ul>
		</div>
	);
}
