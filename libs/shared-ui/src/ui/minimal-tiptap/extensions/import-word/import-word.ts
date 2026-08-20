import type { default as Mammoth } from 'mammoth';

import { Extension } from '@tiptap/core';
import type { GeneralOptions } from '../../types';

import ImportWordButton from './components/import-word-btn';

export interface ImportWordOptions extends GeneralOptions<ImportWordOptions> {
	convert?: (file: File) => Promise<string>;

	upload?: (files: File[]) => Promise<unknown>;

	limit?: number;
	mammothOptions?: Parameters<(typeof Mammoth)['convertToHtml']>[1];
}

export const ImportWord = Extension.create<ImportWordOptions>({
	name: 'importWord',

	addOptions() {
		return {
			...this.parent?.(),
			upload: undefined,
			convert: undefined,
			limit: 1024 * 1024 * 5, // 5 MB
			button: ({ editor, extension, t }) => {
				const { convert, limit, mammothOptions } = extension.options;
				return {
					component: ImportWordButton,
					componentProps: {
						editor,
						convert,
						limit,
						mammothOptions,
						action: () => editor.commands.setHorizontalRule(),
						disabled: !editor.can().setHorizontalRule(),
						icon: 'Word',
						shortcutKeys: ['alt', 'mod', 'S'],
						tooltip: t('Import Word'),
					},
				};
			},
		};
	},
});
