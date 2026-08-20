import { Button } from '@esm-front/shared-ui';
import { MoreHorizontal } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import BoardParticipantFilter from '../boardParticipantFilter';

type Props = {
	setIsBoardMenuVisible: Dispatch<SetStateAction<boolean>>;
	isBoardMenuVisible: boolean;
};

export default function BoardActions({
	isBoardMenuVisible,
	setIsBoardMenuVisible,
}: Props) {
	return (
		<div className="flex items-center justify-end gap-3">
			<BoardParticipantFilter />
			{!isBoardMenuVisible && (
				<Button
					variant={'outline'}
					className="p-0 flex items-center justify-center rounded w-8 h-8 bg-slate-600 hover:bg-slate-800 hover:text-slate-200 border-transparent"
					onClick={() => {
						setIsBoardMenuVisible(true);
					}}
				>
					<MoreHorizontal className="w-5 h-5 text-white" />
				</Button>
			)}
		</div>
	);
}
