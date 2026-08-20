import type { BoardType } from '@esm-front/shared/types';
import { boardBackgrounds } from '../constants';
import BoardItem from './board-item';

type Props = {
	boards: BoardType[];
};

export default function BoardList({ boards }: Props) {
	return boards?.map((board) => {
		const selectedBackgroundImage = boardBackgrounds?.find(
			(item) => item?.id === board?.image_id,
		);

		return (
			<BoardItem
				key={board?.id}
				board={{
					...board,
					image_id: selectedBackgroundImage?.src as string,
				}}
			/>
		);
	});
}
