import type { BoardCardModel } from '@esm-front/shared/types';
import { CardDisplay } from './board-card';

type Props = {
	readonly task: BoardCardModel;
};

export default function ArchivedTask({ task }: Props) {
	return <CardDisplay card={task} state={{ type: 'idle' }} />;
}
