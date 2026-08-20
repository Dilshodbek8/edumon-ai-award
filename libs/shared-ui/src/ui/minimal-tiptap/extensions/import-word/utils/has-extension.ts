import type { Editor } from '@tiptap/core';

export function hasExtension(editor: Editor, name: string): boolean {
	if (!editor) {
		return false;
	}

	// Retrieve the extension manager of the editor, defaulting to an empty array if it doesn't exist
	const { extensions = [] } = editor?.extensionManager ?? {};

	// Check if the extension method with the specified name is present in the extension manager
	const find = extensions.find((i) => i.name === name);

	// Return false if the extension method with the specified name is not found, otherwise return true
	if (!find) {
		return false;
	}
	return true;
}
