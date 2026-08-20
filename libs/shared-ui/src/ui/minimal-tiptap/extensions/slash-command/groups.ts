import type { Group } from './types';

export const slashCommandMenuGroupsList: Group[] = [
	{
		name: 'format',
		title: 'Format',
		commands: [
			{
				name: 'paragraph',
				label: 'Paragraph',
				iconName: 'Type',
				description: 'Normal text',
				action: (editor) => {
					editor.chain().focus().setParagraph().run();
				},
			},
			{
				name: 'heading1',
				label: 'Heading 1',
				iconName: 'Heading1',
				description: 'High priority section title',
				aliases: ['h1'],
				action: (editor) => {
					editor.chain().focus().setHeading({ level: 1 }).run();
				},
			},
			{
				name: 'heading2',
				label: 'Heading 2',
				iconName: 'Heading2',
				description: 'Medium priority section title',
				aliases: ['h2'],
				action: (editor) => {
					editor.chain().focus().setHeading({ level: 2 }).run();
				},
			},
			{
				name: 'heading3',
				label: 'Heading 3',
				iconName: 'Heading3',
				description: 'Low priority section title',
				aliases: ['h3'],
				action: (editor) => {
					editor.chain().focus().setHeading({ level: 3 }).run();
				},
			},

			{
				name: 'heading4',
				label: 'Heading 4',
				iconName: 'Heading4',
				description: 'Lower priority section title',
				aliases: ['h4'],
				action: (editor) => {
					editor.chain().focus().setHeading({ level: 4 }).run();
				},
			},

			{
				name: 'heading5',
				label: 'Heading 5',
				iconName: 'Heading5',
				description: 'Subtle priority section title',
				aliases: ['h5'],
				action: (editor) => {
					editor.chain().focus().setHeading({ level: 5 }).run();
				},
			},

			{
				name: 'heading6',
				label: 'Heading 6',
				iconName: 'Heading6',
				description: 'Subtlest priority section title',
				aliases: ['h6'],
				action: (editor) => {
					editor.chain().focus().setHeading({ level: 6 }).run();
				},
			},

			{
				name: 'blockquote',
				label: 'Blockquote',
				iconName: 'Quote',
				description: 'Element for quoting',
				action: (editor) => {
					editor.chain().focus().setBlockquote().run();
				},
			},
			{
				name: 'codeBlock',
				label: 'Code Block',
				iconName: 'SquareCode',
				description: 'Block of code',
				shouldBeHidden: (editor) => editor.isActive('columns'),
				action: (editor) => {
					editor.chain().focus().setCodeBlock().run();
				},
			},
		],
	},

	{
		name: 'insert',
		title: 'Insert',
		commands: [
			{
				name: 'code',
				label: 'Code',
				iconName: 'Code',
				description: 'Code inline',
				action: (editor) => {
					editor.chain().focus().toggleCode().run();
				},
			},

			{
				name: 'clearFormatting',
				label: 'Reset',
				iconName: 'ListRestart',
				description: 'Clear formatting',
				action: (editor) => editor.chain().focus().unsetAllMarks().run(),
			},
			{
				name: 'horizontalRule',
				label: 'HorizontalRule',
				iconName: 'Minus',
				description: 'Insert a horizontal divider',
				aliases: ['hr'],
				action: (editor) => {
					editor.chain().focus().setHorizontalRule().run();
				},
			},
			{
				name: 'table',
				label: 'Table',
				iconName: 'Table',
				description: 'Table with rows and columns',
				aliases: ['table'],
				action: (editor) => {
					editor
						.chain()
						.focus()
						.insertTable({ rows: 3, cols: 3, withHeaderRow: true })
						.run();
				},
			},
			{
				name: 'columns',

				label: 'Columns',
				iconName: 'Columns2',
				disabled: false,
				description: 'Columns with rows and columns',
				aliases: ['columns'],
				isCommingSoon: true,
				action: (editor) => {
					editor.chain().focus().insertColumns({ cols: 3 }).run();
				},
			},

			{
				name: 'twoColumns',
				label: 'Two Columns',
				iconName: 'Columns2',
				disabled: true,
				description: 'Columns with rows and columns',
				aliases: ['columns'],
				isCommingSoon: true,
				action: (editor) => {
					editor.chain().focus().insertColumns({ cols: 2 }).run();
				},
			},

			{
				name: 'threeColumns',
				label: 'Three Columns',
				iconName: 'Columns3',
				disabled: false,
				description: 'Columns with rows and columns',
				aliases: ['columns'],
				isCommingSoon: true,
				action: (editor) => {
					editor.chain().focus().insertColumns({ cols: 3 }).run();
				},
			},

			{
				name: 'multiColumn',
				label: 'Multi Column',
				iconName: 'Columns4',
				disabled: true,
				description: 'Columns with rows and columns',
				aliases: ['columns'],
				isCommingSoon: true,
				action: (editor) => {
					editor.chain().focus().insertColumns({ cols: 3 }).run();
				},
			},

			{
				name: 'aiChanges',
				label: 'AI Changes',
				iconName: 'Brain',
				description: 'AI Changes',
				action: () => {},
				isCommingSoon: true,
			},

			{
				name: 'aiSuggestion',
				label: 'AI Suggestion',
				iconName: 'BrainCog',
				description: 'AI Suggestion',
				action: () => {},
				isCommingSoon: true,
			},
		],
	},
];

export default slashCommandMenuGroupsList;
