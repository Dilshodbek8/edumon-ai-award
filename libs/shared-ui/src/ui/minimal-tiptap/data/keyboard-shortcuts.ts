interface ShortcutItem {
	command: string;
	windows: string;
	mac: string;
}

export interface ShortcutSection {
	title: string;
	shortcuts: ShortcutItem[];
}

const shortcutSections: ShortcutSection[] = [
	{
		title: 'General',
		shortcuts: [
			{ command: 'Copy', windows: 'Ctrl + C', mac: 'Cmd + C' },
			{ command: 'Cut', windows: 'Ctrl + X', mac: 'Cmd + X' },
			{ command: 'Paste', windows: 'Ctrl + V', mac: 'Cmd + V' },
			{
				command: 'Paste without formatting',
				windows: 'Ctrl + Shift + V',
				mac: 'Cmd + Shift + V',
			},
			{ command: 'Undo', windows: 'Ctrl + Z', mac: 'Cmd + Z' },
			{ command: 'Redo', windows: 'Ctrl + Shift + Z', mac: 'Cmd + Shift + Z' },
			{
				command: 'Add a line break',
				windows: 'Shift + Enter / Ctrl + Enter',
				mac: 'Shift + Enter / Cmd + Enter',
			},
		],
	},
	{
		title: 'Text Formatting',
		shortcuts: [
			{ command: 'Bold', windows: 'Ctrl + B', mac: 'Cmd + B' },
			{ command: 'Italicize', windows: 'Ctrl + I', mac: 'Cmd + I' },
			{ command: 'Underline', windows: 'Ctrl + U', mac: 'Cmd + U' },
			{
				command: 'Strikethrough',
				windows: 'Ctrl + Shift + S',
				mac: 'Cmd + Shift + S',
			},
			{
				command: 'Highlight',
				windows: 'Ctrl + Shift + H',
				mac: 'Cmd + Shift + H',
			},
			{ command: 'Code', windows: 'Ctrl + E', mac: 'Cmd + E' },
		],
	},
	{
		title: 'Paragraph Formatting',
		shortcuts: [
			{
				command: 'Apply normal text style',
				windows: 'Ctrl + Alt + 0',
				mac: 'Cmd + Alt + 0',
			},
			{
				command: 'Apply heading style 1',
				windows: 'Ctrl + Alt + 1',
				mac: 'Cmd + Alt + 1',
			},
			{
				command: 'Apply heading style 2',
				windows: 'Ctrl + Alt + 2',
				mac: 'Cmd + Alt + 2',
			},
			{
				command: 'Apply heading style 3',
				windows: 'Ctrl + Alt + 3',
				mac: 'Cmd + Alt + 3',
			},
			{
				command: 'Apply heading style 4',
				windows: 'Ctrl + Alt + 4',
				mac: 'Cmd + Alt + 4',
			},
			{
				command: 'Apply heading style 5',
				windows: 'Ctrl + Alt + 5',
				mac: 'Cmd + Alt + 5',
			},
			{
				command: 'Apply heading style 6',
				windows: 'Ctrl + Alt + 6',
				mac: 'Cmd + Alt + 6',
			},
			{
				command: 'Ordered list',
				windows: 'Ctrl + Shift + 7',
				mac: 'Cmd + Shift + 7',
			},
			{
				command: 'Bullet list',
				windows: 'Ctrl + Shift + 8',
				mac: 'Cmd + Shift + 8',
			},
			{
				command: 'Task list',
				windows: 'Ctrl + Shift + 9',
				mac: 'Cmd + Shift + 9',
			},
			{
				command: 'Blockquote',
				windows: 'Ctrl + Shift + B',
				mac: 'Cmd + Shift + B',
			},
			{
				command: 'Left align',
				windows: 'Ctrl + Shift + L',
				mac: 'Cmd + Shift + L',
			},
			{
				command: 'Center align',
				windows: 'Ctrl + Shift + E',
				mac: 'Cmd + Shift + E',
			},
			{
				command: 'Right align',
				windows: 'Ctrl + Shift + R',
				mac: 'Cmd + Shift + R',
			},
			{ command: 'Justify', windows: 'Ctrl + Shift + J', mac: 'Cmd + Shift + J' },
			{ command: 'Code block', windows: 'Ctrl + Alt + C', mac: 'Cmd + Alt + C' },
			{ command: 'Subscript', windows: 'Ctrl + ,', mac: 'Cmd + ,' },
			{ command: 'Superscript', windows: 'Ctrl + .', mac: 'Cmd + .' },
		],
	},
	{
		title: 'Text Selection',
		shortcuts: [
			{ command: 'Select all', windows: 'Ctrl + A', mac: 'Cmd + A' },
			{
				command: 'Extend selection one character to left',
				windows: 'Shift + ←',
				mac: 'Shift + ←',
			},
			{
				command: 'Extend selection one character to right',
				windows: 'Shift + →',
				mac: 'Shift + →',
			},
			{
				command: 'Extend selection one line up',
				windows: 'Shift + ↑',
				mac: 'Shift + ↑',
			},
			{
				command: 'Extend selection one line down',
				windows: 'Shift + ↓',
				mac: 'Shift + ↓',
			},
		],
	},
];

export default shortcutSections;
