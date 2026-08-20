import type {
	ExtendedAccessorColumnDef,
	ExtendedDisplayColumnDef,
	ExtendedGroupColumnDef,
} from '@esm-front/shared/interface';
import type { ReactNode } from 'react';

export type ExtendedColumnDef<TData, TValue> =
	| ExtendedDisplayColumnDef<TData, TValue>
	| ExtendedGroupColumnDef<TData, TValue>
	| ExtendedAccessorColumnDef<TData, TValue>;

/**
 * Props for the DataTable component.
 *
 * @template TData - The type of data for each row.
 * @template TValue - The type of value for each column.
 */
export interface DataTableProps<TData, TValue> {
	/**
	 * The columns configuration for the data table.
	 */
	columns: ExtendedColumnDef<TData, TValue>[];

	/**
	 * The data to be displayed in the table.
	 */
	data: TData[];

	/**
	 * Optional callback function that is called when a row is clicked.
	 *
	 * @param data - The data of the clicked row.
	 */
	onRowClick?: (data: TData) => void;

	/**
	 * Optional flag indicating whether the table is in a loading state.
	 */
	isLoading?: boolean;

	/**
	 * Optional configuration for the empty state of the table.
	 */
	empty?: {
		/**
		 * The title to display when the table is empty.
		 */
		title?: string;

		/**
		 * The subtitle to display when the table is empty.
		 */
		subtitle?: string;

		/**
		 * The icon to display when the table is empty.
		 */
		icon?: ReactNode;
	};

	/**
	 * Optional component to render for responsive design.
	 */
	responsiveComponent?: ReactNode;

	/**
	 * viewCheckboxColumn optional field to render checkbox on the each cell
	 */

	viewCheckboxColumn?: boolean | null;

	/**
	 * Enable drag-to-scroll on the table container (Trello-like horizontal scrolling).
	 */
	enableDragScroll?: boolean;
}
