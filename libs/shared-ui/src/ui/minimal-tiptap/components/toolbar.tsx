import type { Editor } from '@tiptap/core';
import { useEditorState } from '@tiptap/react';
import deepEqual from 'deep-equal';
import {
	BoldIcon,
	ItalicIcon,
	ListIcon,
	ListOrdered,
	RedoIcon,
	TableIcon,
	UnderlineIcon,
	UndoIcon,
	WorkflowIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../button';
import { Separator } from '../../seperator';
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '../../tooltip';
import { useEditorContext } from '../context/editor-context';
import ImportWordButton from '../extensions/import-word/components/import-word-btn';
import { KeyboardShortcutsPopover } from '../keyboard-shortcuts';

import AlignmentTooolbar from './alignment';
import { ConvertToBlankButton } from './convert-to-blank-button';
import { InsertHeadingMarkerButton } from './insert-heading-marker-button';
import FontSizeSelector from './font-size-selector';
import { ImageEditDialog } from './image/image-dialog';
import { LinkEditPopover } from './link/link-edit-popover';
import { SearchAndReplaceToolbar } from './search-and-replace-toolbar';
import SectionThree from './section/three';
import CreateTablePopover from './table/create-table-popover';
import { ToolbarButton } from './toolbar-button';

interface EditorToolbarProps {
	readOnly?: boolean;
	organizationId?: string;
	showBlankConverter?: boolean;
	showHeadingMarker?: boolean;
}
const EditorToolbar: React.FC<EditorToolbarProps> = ({
	readOnly,
	organizationId,
	showBlankConverter = false,
	showHeadingMarker = false,
}) => {
	const { editor } = useEditorContext();
	const { t } = useTranslation();

	if (!editor) return null;

	const editorState = useEditorState({
		editor,
		// This function will be called every time the editor state changes
		selector: ({ editor: editorInstance }: { editor: Editor }) => ({
			isBold: editorInstance.isActive('bold'),
			isItalic: editorInstance.isActive('italic'),
			isUnderline: editorInstance.isActive('underline'),
			isRedo: editorInstance.can().redo(),
			isUndo: editorInstance.can().undo(),
			isBulletedList: editorInstance.isActive('bulletList'),
			isNumberedList: editorInstance.isActive('orderedList'),
			isImage: editorInstance.isActive('image'),
		}),
		// This function will be used to compare the previous and the next state
		equalityFn: deepEqual,
	});

	function createTable(options: {
		rows?: number;
		cols?: number;
		withHeaderRow?: boolean;
	}) {
		if (editor) {
			editor
				.chain()
				.focus()
				.insertTable({ ...options, withHeaderRow: false })
				.run();
		}
	}

	return (
		<div className="shrink-0 overflow-x-auto border-border border-b p-2">
			<div className="flex justify-between items-center gap-4">
				<div className="flex w-max items-center gap-2">
					<ToolbarButton
						onClick={() => editor.chain().focus().undo().run()}
						isActive={editorState.isUndo}
						disabled={!editorState.isUndo}
						icon={<UndoIcon className="w-4 h-4" />}
						tooltip="Undo"
						shortcut="Ctrl+Z"
						readOnly={readOnly}
					/>

					<ToolbarButton
						onClick={() => editor.chain().focus().redo().run()}
						isActive={editorState.isRedo}
						disabled={!editorState.isRedo}
						icon={<RedoIcon className="w-4 h-4" />}
						tooltip="Redo"
						shortcut="Ctrl+Y"
						readOnly={readOnly}
					/>

					<ToolbarButton
						onClick={() => editor.chain().focus().toggleBold().run()}
						isActive={editorState.isBold}
						icon={<BoldIcon className="w-4 h-4" />}
						tooltip="Bold"
						shortcut="Ctrl+B"
						readOnly={readOnly}
					/>

					<ToolbarButton
						onClick={() => editor.chain().focus().toggleUnderline().run()}
						isActive={editorState.isUnderline}
						icon={<UnderlineIcon className="w-4 h-4" />}
						tooltip="Underline"
						shortcut="Ctrl+U"
						readOnly={readOnly}
					/>

					<ToolbarButton
						onClick={() => editor.chain().focus().toggleItalic().run()}
						isActive={editorState.isItalic}
						icon={<ItalicIcon className="w-4 h-4" />}
						tooltip="Italic"
						shortcut="Ctrl+I"
						readOnly={readOnly}
					/>

					{showBlankConverter && (
						<>
							<Separator orientation="vertical" className="mx-1 h-8 bg-accent" />
							<ConvertToBlankButton readOnly={readOnly} />
						</>
					)}

					{showHeadingMarker && (
						<>
							<Separator orientation="vertical" className="mx-1 h-8 bg-accent" />
							<InsertHeadingMarkerButton readOnly={readOnly} />
						</>
					)}

					<Separator orientation="vertical" className="mx-1 h-8 bg-accent" />
					<FontSizeSelector readOnly={readOnly} />

					<AlignmentTooolbar />

					<ToolbarButton
						onClick={() => editor.chain().focus().toggleBulletList().run()}
						isActive={editorState.isBulletedList}
						icon={<ListIcon className="w-4 h-4" />}
						tooltip="Bullet List"
						shortcut="Ctrl+Shift+8"
						readOnly={readOnly}
					/>

					<ToolbarButton
						onClick={() => editor.chain().focus().toggleOrderedList().run()}
						isActive={editorState.isNumberedList}
						icon={<ListOrdered className="w-4 h-4" />}
						tooltip="Numbered List"
						shortcut="Ctrl+Shift+7"
						readOnly={readOnly}
					/>
					<ImageEditDialog organizationId={organizationId} readOnly={readOnly} />
					<SectionThree />
					<Separator orientation="vertical" className="mx-1 h-8 bg-accent" />
					<ImportWordButton />
					<LinkEditPopover />
					<TooltipProvider>
						<Tooltip>
							<TooltipTrigger asChild>
								<div>
									<CreateTablePopover createTable={createTable}>
										<Button
											size="icon"
											disabled={editor.isActive('table') || false}
											variant="ghost"
										>
											<TableIcon className="w-4 h-4" />
										</Button>
									</CreateTablePopover>
								</div>
							</TooltipTrigger>
							<TooltipContent>
								<p className="text-xs">{t("Jadval qo'shish")}</p>
							</TooltipContent>
						</Tooltip>
					</TooltipProvider>
					<TooltipProvider>
						<Tooltip>
							<TooltipTrigger asChild>
								<Button
									size="icon"
									variant="ghost"
									onClick={() => editor.commands.insertDrawIo()}
									disabled={readOnly}
								>
									<WorkflowIcon className="w-4 h-4" />
								</Button>
							</TooltipTrigger>
							<TooltipContent>
								<p className="text-xs">{t("Diagramma qo'shish")}</p>
							</TooltipContent>
						</Tooltip>
					</TooltipProvider>
					<SearchAndReplaceToolbar readOnly={readOnly} />
				</div>
				<KeyboardShortcutsPopover />
			</div>
		</div>
	);
};

export default EditorToolbar;
