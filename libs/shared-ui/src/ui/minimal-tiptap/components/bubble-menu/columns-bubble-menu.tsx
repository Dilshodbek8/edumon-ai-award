import { BubbleMenu } from '@tiptap/react';
import { Trash2 } from 'lucide-react';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useEditorContext } from '../../context/editor-context';
import { MultiColumn } from '../../extensions';
import { deleteNode } from '../../utils/delete-node';
import { ActionButton } from '../action-button';

function ColumnAddLeft() {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width="1em"
			height="1em"
			viewBox="0 0 24 24"
		>
			<path
				fill="none"
				stroke="currentColor"
				strokeLinecap="round"
				strokeLinejoin="round"
				strokeWidth="2"
				d="M14 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1m-9 8h4m-2-2v4"
			/>
		</svg>
	);
}

function ColumnAddRight() {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width="1em"
			height="1em"
			viewBox="0 0 24 24"
		>
			<path
				fill="none"
				stroke="currentColor"
				strokeLinecap="round"
				strokeLinejoin="round"
				strokeWidth="2"
				d="M6 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1m9 8h4m-2-2v4"
			/>
		</svg>
	);
}

function DeleteColumn() {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			xmlnsXlink="http://www.w3.org/1999/xlink"
			aria-hidden="true"
			role="img"
			className="richtext-w-4 richtext-h-4"
			width="1em"
			height="1em"
			viewBox="0 0 24 24"
		>
			<path
				fill="none"
				stroke="currentColor"
				strokeLinecap="round"
				strokeLinejoin="round"
				strokeWidth="1.5"
				d="M5.5 3c1.404 0 2.107 0 2.611.38c.219.164.406.375.552.62C9 4.568 9 5.358 9 6.938v10.125c0 1.58 0 2.37-.337 2.937a2.1 2.1 0 0 1-.552.621c-.504.38-1.207.38-2.611.38s-2.107 0-2.611-.38a2.1 2.1 0 0 1-.552-.62C2 19.432 2 18.642 2 17.062V6.938c0-1.58 0-2.37.337-2.938a2.1 2.1 0 0 1 .552-.62C3.393 3 4.096 3 5.5 3M20 11.938v5.124c0 1.58 0 2.37-.337 2.938a2.1 2.1 0 0 1-.552.62c-.504.38-1.207.38-2.611.38s-2.107 0-2.611-.38a2.1 2.1 0 0 1-.552-.62C13 19.433 13 18.642 13 17.063V6.938c0-1.58 0-2.37.337-2.938M22 9l-6-6m6 0l-6 6"
				color="currentColor"
			/>
		</svg>
	);
}

export function ColumnsBubbleMenu() {
	const { t } = useTranslation();
	const { editor } = useEditorContext();

	if (!editor) return null;

	const shouldShow = useCallback(
		() => editor.isActive(MultiColumn.name),
		[editor],
	);
	const deleteMe = useCallback(
		() => deleteNode(MultiColumn.name, editor),
		[editor],
	);
	const addColBefore = useCallback(
		() => editor.chain().focus().addColBefore().run(),
		[editor],
	);
	const addColAfter = useCallback(
		() => editor.chain().focus().addColAfter().run(),
		[editor],
	);
	const deleteCol = useCallback(
		() => editor.chain().focus().deleteCol().run(),
		[editor],
	);

	return (
		<BubbleMenu
			editor={editor}
			pluginKey="columns-bubble-menu"
			shouldShow={shouldShow}
			tippyOptions={{
				popperOptions: {
					modifiers: [{ name: 'flip', enabled: false }],
				},
				placement: 'bottom-start',
				offset: [-2, 16],
				zIndex: 9999,
			}}
		>
			<div className="flex shadow-md border rounded-md p-1 pointer-events-auto">
				<ActionButton
					action={addColBefore}
					icon={<ColumnAddLeft />}
					tooltip={t('Insert column before')}
				/>

				<ActionButton
					action={addColAfter}
					icon={<ColumnAddRight />}
					tooltip={t('Insert column after')}
				/>

				<ActionButton
					action={deleteCol}
					icon={<DeleteColumn />}
					tooltip={t('Delete column')}
				/>

				<ActionButton
					action={deleteMe}
					icon={<Trash2 />}
					tooltip={t('Delete multi column')}
				/>
			</div>
		</BubbleMenu>
	);
}
