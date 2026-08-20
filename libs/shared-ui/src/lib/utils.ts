import type { Editor } from '@tiptap/core';
import type { ClassValue } from 'clsx';
import clsx from 'clsx';

import { useCallback } from 'react';
import { twMerge } from 'tailwind-merge';
import { setRef } from './set-ref';

export type PossibleRef<T> = React.Ref<T> | undefined;

export const NODE_HANDLES_SELECTED_STYLE_CLASSNAME =
	'node-handles-selected-style';

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export const duplicateContent = (editor: Editor) => {
	const { view } = editor;
	const { state } = view;
	const { selection } = state;

	editor
		.chain()
		.insertContentAt(
			selection.to,
			selection.content().content.firstChild?.toJSON(),
			{
				updateSelection: true,
			},
		)
		.focus(selection.to)
		.run();
};

export function isValidUrl(url: string) {
	return /^https?:\/\/\S+$/.test(url);
}

export function debounce<T extends (...args: any[]) => void>(
	func: T,
	wait: number,
): (...args: Parameters<T>) => void {
	let timeout: NodeJS.Timeout;
	return (...args: Parameters<T>) => {
		clearTimeout(timeout);
		timeout = setTimeout(() => func(...args), wait);
	};
}

function composeRefs<T>(...refs: PossibleRef<T>[]): (element: T) => void {
	return (element: T) => {
		for (const ref of refs) {
			setRef(ref, element);
		}
	};
}

function useComposedRefs<T>(...refs: PossibleRef<T>[]): React.RefCallback<T> {
	return useCallback(composeRefs(...refs), refs);
}

export { composeRefs, useComposedRefs };
