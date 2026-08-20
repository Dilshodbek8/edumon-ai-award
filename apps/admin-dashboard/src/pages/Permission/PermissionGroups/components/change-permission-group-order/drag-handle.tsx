import { Button } from '@esm-front/shared-ui';
import { GripVertical } from 'lucide-react';
import { useContext } from 'react';
import { SortableItemContext } from './sortable-item';

export function DragHandle() {
	const { attributes, listeners, ref } = useContext(SortableItemContext);

	return (
		<Button
			type="button"
			size="icon"
			variant="outline"
			{...attributes}
			{...listeners}
			ref={ref}
		>
			<GripVertical strokeWidth={1} className="h-5 w-5" />
		</Button>
	);
}
