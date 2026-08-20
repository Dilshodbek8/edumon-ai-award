import type { Editor } from '@tiptap/core';
import { NodeSelection } from 'prosemirror-state';

export function deleteNode(nodeType: string, editor: Editor): boolean {
	const { state } = editor;
	const { selection, tr } = state;
	const $pos = selection.$anchor;
	let done = false;

	if ($pos.depth > 0) {
		for (let d = $pos.depth; d > 0; d--) {
			const node = $pos.node(d);
			if (node.type.name === nodeType) {
				editor.view?.dispatch(
					tr.delete($pos.before(d), $pos.after(d)).scrollIntoView(),
				);
				done = true;
				break;
			}
		}
	} else if (selection instanceof NodeSelection && selection.node) {
		if (selection.node.type.name === nodeType) {
			editor.chain().deleteSelection().run();
			done = true;
		}
	}

	if (!done) {
		const pos = $pos.pos;
		const node = tr.doc.nodeAt(pos);

		if (node && node.type.name === nodeType) {
			editor.view?.dispatch(tr.delete(pos, pos + node.nodeSize));
			done = true;
		}
	}

	return done;
}
