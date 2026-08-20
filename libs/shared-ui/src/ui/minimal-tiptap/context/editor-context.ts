import type { Editor } from '@tiptap/react';
import { createContext, useContext } from 'react';

interface EditorContextProps {
	editor: Editor | null;
	readOnly?: boolean;
	diagramMode?: boolean;
	startQuestionNumber?: number;
	endQuestionNumber?: number;
	useBase64?: boolean;
}

export const EditorContext = createContext<EditorContextProps>({
	editor: null,
	readOnly: false,
	diagramMode: false,
	startQuestionNumber: 1,
	endQuestionNumber: 5,
	useBase64: false,
});

export const useEditorContext = () => useContext(EditorContext);
