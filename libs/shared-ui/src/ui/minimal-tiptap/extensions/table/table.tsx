import TiptapTable from '@tiptap/extension-table';
import type { TableCellOptions } from '@tiptap/extension-table-cell';
import type { TableHeaderOptions } from '@tiptap/extension-table-header';
import { TableHeader } from '@tiptap/extension-table-header';
import type { TableRowOptions } from '@tiptap/extension-table-row';
import { TableIcon } from 'lucide-react';
import TableActionButton from '../../components/table-action-button';
import type { GeneralOptions } from '../../types';
import {
	TableCellBackground,
	type TableCellBackgroundOptions,
} from './cell-background';
import { TableCell } from './table-components/table-cell';
import { TableRow } from './table-components/table-row';

export interface TableOptions extends GeneralOptions<TableOptions> {
	HTMLAttributes: Record<string, any>;
	resizable: boolean;
	handleWidth: number;
	cellMinWidth: number;
	lastColumnResizable: boolean;
	allowTableNodeSelection: boolean;
	/** options for table rows */
	tableRow: Partial<TableRowOptions>;
	/** options for table headers */
	tableHeader: Partial<TableHeaderOptions>;
	/** options for table cells */
	tableCell: Partial<TableCellOptions>;
	/** options for table cell background */
	tableCellBackground: Partial<TableCellBackgroundOptions>;
}

export const Table = TiptapTable.extend<TableOptions>({
	addOptions() {
		return {
			...this.parent?.(),
			HTMLAttributes: {},
			resizable: true,
			handleWidth: 5,
			cellMinWidth: 25,
			lastColumnResizable: true,
			allowTableNodeSelection: false,

			button: ({ editor }) => ({
				component: TableActionButton,
				componentProps: {
					disabled: editor.isActive('table') || false,
					icon: <TableIcon />,
					tooltip: 'Table',
					editor,
				},
			}),
		};
	},

	addAttributes() {
		return {
			style: {
				default:
					'border: 1px solid #000; border-collapse: collapse; table-layout: fixed;',
			},
		};
	},

	addExtensions() {
		return [
			TableRow.configure(this.options.tableRow),
			TableHeader.configure(this.options.tableHeader),
			TableCell.configure(this.options.tableCell),
			TableCellBackground.configure(this.options.tableCellBackground),
		];
	},
});
