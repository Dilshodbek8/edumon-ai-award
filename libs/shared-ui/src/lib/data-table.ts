import type { ExtendedColumnDef } from '../types';

type FixedPosition = 'left' | 'right';

export type FixedColType = {
	fixed?: FixedPosition;
	gap?: number;
	width?: number | string;
	index?: string;
};

export function getCommonPinningStyles<TData, TValue>(
	fixedColumn: Record<number, FixedColType>,
	columns: ExtendedColumnDef<TData, TValue>[],
	index: number,
): React.CSSProperties {
	const columnConfig = fixedColumn[index];

	if (!columnConfig) {
		return {};
	}

	if (columnConfig.fixed) {
		const position = columnConfig.fixed;
		const gap = columnConfig.gap ?? 0;
		const width = columnConfig.width;
		const zIndex = position === 'right' ? `${columns.length - index}` : '1';

		return {
			position: 'sticky',
			[position]: `${gap}px`,
			...(width && { width: typeof width === 'number' ? `${width}px` : width }),
			zIndex,
		} as React.CSSProperties;
	}

	return columnConfig.width
		? {
				width:
					typeof columnConfig.width === 'number'
						? `${columnConfig.width}px`
						: columnConfig.width,
			}
		: {};
}
