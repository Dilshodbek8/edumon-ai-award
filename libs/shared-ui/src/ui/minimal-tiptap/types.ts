import type { EditorState } from '@tiptap/pm/state';
import type { EditorView } from '@tiptap/pm/view';
import type { Editor, Extension } from '@tiptap/react';
import type { ReactNode } from 'react';

export interface LinkProps {
	url: string;
	text?: string;
	openInNewTab?: boolean;
}

export interface ShouldShowProps {
	editor: Editor;
	view: EditorView;
	state: EditorState;
	oldState?: EditorState;
	from: number;
	to: number;
}

export interface FormatAction {
	label: string;
	icon?: ReactNode;
	action: (editor: Editor) => void;
	isActive: (editor: Editor) => boolean;
	canExecute: (editor: Editor) => boolean;
	shortcuts: string[];
	value: string;
}

/**
 * Represents the slots for the ButtonView component.
 */
export interface ButtonViewReturnComponentSlots {
	/** Dialog slot */
	dialog: () => ReactNode;
	[x: string]: () => ReactNode;
}

/**
 * Represents the props for the ButtonView component.
 */
export interface ButtonViewReturnComponentProps {
	/** Method triggered when action is performed */
	action?: (value?: any) => void;
	/** Whether it is in the active state */
	isActive?: () => boolean;
	/** Button icon */
	icon?: ReactNode;
	/** Text displayed on hover */
	tooltip?: string;
	[x: string]: any;
}

/**
 * Represents the return value for the ButtonView component.
 */
export interface ButtonViewReturn {
	/** Component */
	component: React.ComponentType<any>;
	/** Component props */
	componentProps: ButtonViewReturnComponentProps;
	/** Component slots */
	componentSlots?: ButtonViewReturnComponentSlots;
}

export interface ButtonViewParams<T = any> {
	/** Editor object */
	editor: Editor;
	/** Extension object */
	extension: Extension<T>;
	/** Translation function */
	t: (path: string) => string;
}

/**
 * Represents the ButtonView function.
 */
export type ButtonView<T = any> = (
	options: ButtonViewParams<T>,
) => ButtonViewReturn | ButtonViewReturn[];

export interface GeneralOptions<T> {
	/** Enabled divider */
	divider: boolean;
	/** Enabled spacer */
	spacer: boolean;
	/** Button view function */
	button: ButtonView<T>;
	/** Show on Toolbar */
	toolbar?: boolean;
}
