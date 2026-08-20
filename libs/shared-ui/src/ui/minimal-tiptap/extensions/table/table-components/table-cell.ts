import { TableCell as TBCell } from '@tiptap/extension-table-cell';
import { mergeAttributes } from '@tiptap/core';

export const TableCell = TBCell.extend({
	addOptions() {
		return {
			...this.parent?.(),
			HTMLAttributes: {
				style: 'border-right: 1px solid #000; padding: 8px 12px;',
			},
		};
	},

	renderHTML({ HTMLAttributes }) {
		const cellAttrs = mergeAttributes(
			this.options.HTMLAttributes,
			HTMLAttributes,
		);

		// If colwidth exists, add it as inline style
		if (HTMLAttributes.colwidth) {
			const width = Array.isArray(HTMLAttributes.colwidth)
				? HTMLAttributes.colwidth[0]
				: HTMLAttributes.colwidth;

			const existingStyle = cellAttrs.style || '';
			cellAttrs.style = `${existingStyle}; width: ${width}px; min-width: ${width}px;`;
		}

		return ['td', cellAttrs, 0];
	},
});
