import { EditorContent, type Content } from '@tiptap/react';
import * as React from 'react';
import { cn } from '../../lib';
import { ColumnsBubbleMenu } from './components/bubble-menu/columns-bubble-menu';
import { LinkBubbleMenu } from './components/bubble-menu/link-bubble-menu';
import { TableBubbleMenu } from './components/bubble-menu/table-bubble-menu';
import { MeasuredContainer } from './components/measured-container';
import EditorToolbar from './components/toolbar';
import { EditorContext } from './context/editor-context';
import type { UseMinimalTiptapEditorProps } from './hooks/use-minimal-tiptap';
import useMinimalTiptapEditor from './hooks/use-minimal-tiptap';
import './styles/index.css';

export interface MinimalTiptapProps
	extends Omit<UseMinimalTiptapEditorProps, 'onUpdate'> {
	value?: Content;
	onChange?: (value: Content) => void;
	className?: string;
	editorContentClassName?: string;
	readOnly?: boolean;
	hideToolbar?: boolean;
	autoFocus?: boolean;
	showBlankConverter?: boolean;
	showHeadingMarker?: boolean;
	diagramMode?: boolean;
	startQuestionNumber?: number;
	endQuestionNumber?: number;
	useBase64?: boolean;
}

const MinimalTiptapEditorComponent = ({
	value,
	onChange,
	className,
	editorContentClassName,
	hideToolbar,
	readOnly,
	immediatelyRender = false,
	autoFocus = false,
	organizationId,
	showBlankConverter = false,
	showHeadingMarker = false,
	diagramMode = false,
	startQuestionNumber = 1,
	endQuestionNumber = 5,
	useBase64 = false,
	...props
}: MinimalTiptapProps) => {
	const id = React.useId();
	const editor = useMinimalTiptapEditor({
		value,
		onUpdate: onChange,
		readOnly,
		immediatelyRender,
		organizationId,
		diagramMode,
		startQuestionNumber,
		endQuestionNumber,
		...props,
	});

	const editorContentRef = React.useRef<HTMLDivElement>(null);

	React.useEffect(() => {
		if (autoFocus && editor && !editor.isDestroyed && !readOnly) {
			const timer = setTimeout(() => {
				editor.commands.focus('end');
			}, 100);
			return () => clearTimeout(timer);
		}
	}, [editor, autoFocus, readOnly]);

	// Sync external value changes to editor (for programmatic updates like import)
	React.useEffect(() => {
		if (editor && !editor.isDestroyed && value !== undefined) {
			const currentContent = editor.getHTML();
			// Only update if the content is actually different to avoid cursor jumping
			if (currentContent !== value) {
				editor.commands.setContent(value, false);
			}
		}
	}, [editor, value]);

	if (!editor) return null;

	return (
		<EditorContext.Provider
			value={{
				editor,
				readOnly,
				diagramMode,
				startQuestionNumber,
				endQuestionNumber,
				useBase64,
			}}
		>
			<MeasuredContainer
				as="div"
				name="editor"
				className={cn(
					'flex h-auto min-h-72 w-full flex-col p-2 rounded-md border border-input shadow transition-all',
					'focus-within:outline-none focus-within:ring-2 focus-within:ring-ring/70 focus-within:border-ring focus-within:shadow-md',
					className,
					readOnly && 'input-readonly border-none shadow-none p-0',
				)}
			>
				{!hideToolbar && (
					<EditorToolbar
						readOnly={readOnly}
						organizationId={organizationId}
						showBlankConverter={showBlankConverter}
						showHeadingMarker={showHeadingMarker}
					/>
				)}
				<EditorContent
					editor={editor}
					id={id}
					ref={editorContentRef}
					className={cn(
						'minimal-tiptap-editor p-4',
						readOnly && 'input-readonly',
						editorContentClassName,
					)}
				/>
				<TableBubbleMenu editor={editor} />
				<LinkBubbleMenu />
				<ColumnsBubbleMenu />
			</MeasuredContainer>
		</EditorContext.Provider>
	);
};

export const MinimalTiptapEditor = React.memo(MinimalTiptapEditorComponent);
