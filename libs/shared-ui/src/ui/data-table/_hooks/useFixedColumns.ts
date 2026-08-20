import { useLayoutEffect, useState } from 'react';
import type { FixedColType } from '../../../lib/data-table';
import type { ExtendedColumnDef } from '../../../types/data-table';

function useFixedColumns(columns: ExtendedColumnDef<any, any>[]): {
	[key: string]: FixedColType;
} {
	const [fixedColumns, setFixedColumns] = useState<{
		[key: string]: FixedColType;
	}>({});

	useLayoutEffect(() => {
		const columnFixedIndex: { [key: string]: FixedColType } = {};

		let leftGap = 0;
		let rightGap = 0;

		// Calculate fixed positions for left-aligned columns (keyed by position index).
		columns.forEach((col, i) => {
			if (col.fixed === 'left') {
				columnFixedIndex[i] = {
					index: col.cellId as string,
					width: col.width as number,
					gap: leftGap,
					fixed: 'left',
				};
				leftGap += col.width as number;
			} else if (col.fixed !== 'right') {
				columnFixedIndex[i] = {
					index: col.cellId as string,
					width: col.width as number,
					gap: 0,
				};
			}
		});

		// Calculate fixed positions for right-aligned columns in reverse order.
		columns
			.slice()
			.reverse()
			.forEach((col) => {
				if (col.fixed === 'right' && col.cellId) {
					const posIndex = columns.indexOf(col);
					columnFixedIndex[posIndex] = {
						index: col.cellId as string,
						width: col.width as number,
						gap: rightGap,
						fixed: 'right',
					};
					rightGap += col.width as number;
				}
			});

		setFixedColumns(columnFixedIndex);
	}, [columns]);

	return fixedColumns;
}

export default useFixedColumns;
