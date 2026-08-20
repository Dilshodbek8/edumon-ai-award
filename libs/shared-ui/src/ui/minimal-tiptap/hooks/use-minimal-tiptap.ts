import {
	fileControllerFindOne,
	handleApiError,
	useFileControllerUploadFile,
} from '@esm-front/shared';
import type { UploadedFileInfoProps } from '@esm-front/shared/types';
import Document from '@tiptap/extension-document';
import Highlight from '@tiptap/extension-highlight';
import History from '@tiptap/extension-history';
import { TaskItem, TaskList } from '@tiptap/extension-list';
import { Placeholder } from '@tiptap/extension-placeholder';
import Superscript from '@tiptap/extension-superscript';
import Text from '@tiptap/extension-text';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import { Typography } from '@tiptap/extension-typography';
import { Underline } from '@tiptap/extension-underline';
import type { Content, UseEditorOptions } from '@tiptap/react';
import { useEditor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { Markdown } from 'tiptap-markdown';
import drawIoExtension from '@rcode-link/tiptap-drawio';
import { cn, debounce } from '../../../lib/utils';
import {
	CodeBlockLowlight,
	Color,
	Column,
	DiagramLabelling,
	FontSize,
	HorizontalRule,
	Image,
	ImportWord,
	Link,
	MultiColumn,
	ResetMarksOnEnter,
	SearchAndReplace,
	Selection,
	Table,
	UnsetAllMarks,
	type UploadReturnType,
} from '../extensions';
import { Indent } from '../extensions/indent';
import SlashCommand from '../extensions/slash-command/slash-command';

export interface UseMinimalTiptapEditorProps extends UseEditorOptions {
	value?: Content;
	output?: 'html' | 'json' | 'text';
	placeholder?: string;
	readOnly?: boolean;
	editorClassName?: string;
	onUpdate?: (content: Content) => void;
	onBlur?: (content: Content) => void;
	organizationId?: string; // Organization id for image uploading
	diagramMode?: boolean; // Enable diagram labelling mode
	startQuestionNumber?: number; // Start question number for diagram
	endQuestionNumber?: number; // End question number for diagram
}

const useMinimalTiptapEditor = (props: UseMinimalTiptapEditorProps) => {
	const { t } = useTranslation();

	const { mutateAsync } = useFileControllerUploadFile();

	const {
		value,
		placeholder = t("Ko'proq buyruqlar uchun / command dan foydalaning"),
		editorClassName,
		readOnly = false,
		onUpdate,
		immediatelyRender,
		organizationId,
		diagramMode = false,
		startQuestionNumber = 1,
		endQuestionNumber = 5,
	} = props;

	const onValueChange = useCallback(
		debounce((value: string) => onUpdate?.(value), 500),
		[],
	);

	const editor = useEditor({
		extensions: [
			Markdown.configure({
				html: true, // Allow HTML input/output
				tightLists: true, // No <p> inside <li> in markdown output
				tightListClass: 'tight', // Add class to <ul> allowing you to remove <p> margins when tight
				bulletListMarker: '-', // <li> prefix in markdown output
				linkify: false, // Create links from "https://..." text
				breaks: false, // New lines (\n) in markdown input are converted to <br>
				transformPastedText: false, // Allow to paste markdown text in the editor
				transformCopiedText: false, // Copied text is transformed to markdown
			}),
			Document,
			ImportWord,
			TaskList,
			Highlight.configure({ multicolor: true }),
			TaskItem.configure({
				nested: true,
			}),
			Table,
			Superscript,
			History,
			StarterKit.configure({
				horizontalRule: false,
				codeBlock: false,
				paragraph: { HTMLAttributes: { class: 'text-node' } },
				heading: { HTMLAttributes: { class: 'heading-node' } },
				blockquote: { HTMLAttributes: { class: 'block-node' } },
				bulletList: { HTMLAttributes: { class: 'list-node' } },
				orderedList: { HTMLAttributes: { class: 'list-node' } },
				code: {
					HTMLAttributes: {
						class: 'inline',
						spellcheck: 'false',
						'data-type': 'code',
					},
				},
				dropcursor: { width: 2, class: 'ProseMirror-dropcursor border' },
				history: false,
				document: false,
				text: false,
			}),
			Link,
			TextAlign.configure({
				types: ['heading', 'paragraph'],
			}),
			Text,
			Underline,
			SlashCommand,
			Indent,
			Image.configure({
				allowedMimeTypes: ['image/*'],
				maxFileSize: 5 * 1024 * 1024,
				allowBase64: true,
				organizationId,
				uploadFn: async (file): Promise<UploadReturnType> => {
					console.log(file);
					try {
						console.log('Uploading..');
						const result = await mutateAsync({
							data: {
								file: file,
								org_id: organizationId,
								is_public: true,
							},
						});

						console.log('Uploaded');

						const uploadedFile = result as unknown as UploadedFileInfoProps;
						console.log('GET File');
						const fileURL = await fileControllerFindOne(uploadedFile.id, {
							redirect: 'false',
						});
						console.log('GET file url', fileURL);

						return { id: uploadedFile.id, src: fileURL as unknown as string };
					} catch (error) {
						handleApiError(error);
						throw error;
					}
				},
				onValidationError(errors) {
					errors.forEach((error) => {
						toast.error(`${'Image validation error'}: ${error.reason}`, {
							position: 'bottom-right',
						});
					});
				},
				inline: true,
				readOnly,
			}),
			DiagramLabelling.configure({
				organizationId,
				startQuestionNumber,
				endQuestionNumber,
				uploadFn: async (file): Promise<string> => {
					try {
						const result = await mutateAsync({
							data: {
								file: file,
								org_id: organizationId,
								is_public: true,
							},
						});

						const uploadedFile = result as unknown as UploadedFileInfoProps;
						const fileURL = await fileControllerFindOne(uploadedFile.id, {
							redirect: 'false',
						});

						return fileURL as unknown as string;
					} catch (error) {
						handleApiError(error);
						throw error;
					}
				},
			}),
			Color,
			TextStyle,
			Selection,
			Typography,
			UnsetAllMarks,
			HorizontalRule,
			ResetMarksOnEnter,
			SearchAndReplace,
			CodeBlockLowlight,
			MultiColumn,
			FontSize,
			Column,
			drawIoExtension.configure({
				openDialog: 'dblclick',
				drawIoLink:
					'https://embed.diagrams.net/?embed=1&ui=atlas&spin=1&modified=unsavedChanges&proto=json&scale=1',
			}),
			Placeholder.configure({ placeholder: () => placeholder }),
		],
		immediatelyRender,
		content: value,
		editable: !readOnly,
		editorProps: {
			attributes: {
				autocomplete: 'off',
				autocorrect: 'off',
				autocapitalize: 'off',
				class: cn('focus:outline-none', editorClassName),
				spellcheck: 'false',
			},
		},
		onUpdate: ({ editor }) => {
			onValueChange(editor.getHTML());
		},
	});
	return editor;
};

export default useMinimalTiptapEditor;
