import type { Editor } from '@tiptap/react';

type ShortcutKeyResult = {
	symbol: string;
	readable: string;
};

export type FileError = {
	file: File | string;
	reason: 'type' | 'size' | 'invalidBase64' | 'base64NotAllowed';
};

export type FileValidationOptions = {
	allowedMimeTypes: string[];
	maxFileSize?: number;
	allowBase64: boolean;
};

type FileInput = File | { src: string | File; alt?: string; title?: string };

export const isClient = (): boolean => typeof window !== 'undefined';
export const isServer = (): boolean => !isClient();
export const isMacOS = (): boolean =>
	isClient() && window.navigator.platform === 'MacIntel';

const shortcutKeyMap: Record<string, ShortcutKeyResult> = {
	mod: isMacOS()
		? { symbol: '⌘', readable: 'Command' }
		: { symbol: 'Ctrl', readable: 'Control' },
	alt: isMacOS()
		? { symbol: '⌥', readable: 'Option' }
		: { symbol: 'Alt', readable: 'Alt' },
	shift: { symbol: '⇧', readable: 'Shift' },
};

export const getShortcutKey = (key: string): ShortcutKeyResult =>
	shortcutKeyMap[key.toLowerCase()] || { symbol: key, readable: key };

export const getShortcutKeys = (keys: string[]): ShortcutKeyResult[] =>
	keys.map(getShortcutKey);

export const isUrl = (
	text: string,
	options: { requireHostname: boolean; allowBase64?: boolean } = {
		requireHostname: false,
	},
): boolean => {
	if (text.includes('\n')) return false;

	try {
		const url = new URL(text);
		const blockedProtocols = [
			'javascript:',
			'file:',
			'vbscript:',
			...(options.allowBase64 ? [] : ['data:']),
		];

		if (blockedProtocols.includes(url.protocol)) return false;
		if (options.allowBase64 && url.protocol === 'data:')
			return /^data:image\/[a-z]+;base64,/.test(text);
		if (url.hostname) return true;

		return (
			url.protocol !== '' &&
			(url.pathname.startsWith('//') || url.pathname.startsWith('http')) &&
			!options.requireHostname
		);
	} catch {
		return false;
	}
};

export const sanitizeUrl = (
	url: string | null | undefined,
	options: { allowBase64?: boolean } = {},
): string | undefined => {
	if (!url) return undefined;

	if (options.allowBase64 && url.startsWith('data:image')) {
		return isUrl(url, { requireHostname: false, allowBase64: true })
			? url
			: undefined;
	}

	return isUrl(url, {
		requireHostname: false,
		allowBase64: options.allowBase64,
	}) || /^(\/|#|mailto:|sms:|fax:|tel:)/.test(url)
		? url
		: `https://${url}`;
};

export const blobUrlToBase64 = async (blobUrl: string): Promise<string> => {
	const response = await fetch(blobUrl);
	const blob = await response.blob();

	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onloadend = () => {
			if (typeof reader.result === 'string') {
				resolve(reader.result);
			} else {
				reject(new Error('Failed to convert Blob to base64'));
			}
		};
		reader.onerror = reject;
		reader.readAsDataURL(blob);
	});
};

export const fileToBase64 = (
	file: File | Blob | UploadedFileInfoProps,
): Promise<void> => {
	console.log('file', file);
	return getFileController({ fileIdentifier: (file as UploadedFileInfoProps).id as string, requestType: 'CDN' }) as unknown as Promise<void>;
};

const validateFileOrBase64 = <T extends FileInput>(
	input: File | string,
	options: FileValidationOptions,
	originalFile: T,
	validFiles: T[],
	errors: FileError[],
): void => {
	const { isValidType, isValidSize } = checkTypeAndSize(input, options);

	if (isValidType && isValidSize) {
		validFiles.push(originalFile);
	} else {
		if (!isValidType) errors.push({ file: input, reason: 'type' });
		if (!isValidSize) errors.push({ file: input, reason: 'size' });
	}
};

const checkTypeAndSize = (
	input: File | string,
	{ allowedMimeTypes, maxFileSize }: FileValidationOptions,
): { isValidType: boolean; isValidSize: boolean } => {
	const mimeType = input instanceof File ? input.type : base64MimeType(input);
	const size =
		input instanceof File ? input.size : atob(input.split(',')[1]).length;

	const isValidType =
		allowedMimeTypes.length === 0 ||
		allowedMimeTypes.includes(mimeType) ||
		allowedMimeTypes.includes(`${mimeType.split('/')[0]}/*`);

	const isValidSize = !maxFileSize || size <= maxFileSize;

	return { isValidType, isValidSize };
};

const base64MimeType = (encoded: string): string => {
	const result = encoded.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/);
	return result && result.length > 1 ? result[1] : 'unknown';
};

const isBase64 = (str: string): boolean => {
	if (str.startsWith('data:')) {
		const matches = str.match(/^data:[^;]+;base64,(.+)$/);
		// biome-ignore lint/complexity/useOptionalChain: <unresolved>
		if (matches && matches[1]) {
			str = matches[1];
		} else {
			return false;
		}
	}

	try {
		return btoa(atob(str)) === str;
	} catch {
		return false;
	}
};

export const filterFiles = <T extends FileInput>(
	files: T[],
	options: FileValidationOptions,
): [T[], FileError[]] => {
	const validFiles: T[] = [];
	const errors: FileError[] = [];

	files.forEach((file) => {
		const actualFile = 'src' in file ? file.src : file;

		if (actualFile instanceof File) {
			validateFileOrBase64(actualFile, options, file, validFiles, errors);
		} else if (typeof actualFile === 'string') {
			if (isBase64(actualFile)) {
				if (options.allowBase64) {
					validateFileOrBase64(actualFile, options, file, validFiles, errors);
				} else {
					errors.push({ file: actualFile, reason: 'base64NotAllowed' });
				}
			} else {
				if (!sanitizeUrl(actualFile, { allowBase64: options.allowBase64 })) {
					errors.push({ file: actualFile, reason: 'invalidBase64' });
				} else {
					validFiles.push(file);
				}
			}
		}
	});

	return [validFiles, errors];
};

// Indent

import { getFileController } from '@esm-front/shared';
import type { UploadedFileInfoProps } from '@esm-front/shared/types';
import type { Command } from '@tiptap/core';
import { isList, isNumber } from '@tiptap/core';
import {
	AllSelection,
	TextSelection,
	type Transaction,
} from '@tiptap/pm/state';

export enum IndentProps {
	max = 7,
	min = 0,

	more = 1,
	less = -1,
}
export function clamp(val: number, min: number, max: number): number {
	if (val < min) {
		return min;
	}
	if (val > max) {
		return max;
	}
	return val;
}
function updateIndentLevel(
	tr: Transaction,
	delta: number,
	types: string[],
	editor: Editor,
): Transaction {
	const { doc, selection } = tr;

	if (!doc || !selection) return tr;

	if (
		!(selection instanceof TextSelection || selection instanceof AllSelection)
	) {
		return tr;
	}

	const { from, to } = selection;

	doc.nodesBetween(from, to, (node, pos) => {
		const nodeType = node.type;

		if (types.includes(nodeType.name)) {
			tr = setNodeIndentMarkup(tr, pos, delta);
			return false;
		}
		if (isList(node.type.name, editor.extensionManager.extensions)) {
			return false;
		}
		return true;
	});

	return tr;
}

export function setNodeIndentMarkup(
	tr: Transaction,
	pos: number,
	delta: number,
): Transaction {
	if (!tr.doc) return tr;

	const node = tr.doc.nodeAt(pos);
	if (!node) return tr;

	const minIndent = IndentProps.min;
	const maxIndent = IndentProps.max;

	const indent = clamp((node.attrs.indent || 0) + delta, minIndent, maxIndent);

	if (indent === node.attrs.indent) return tr;

	const nodeAttrs = {
		...node.attrs,
		indent,
	};

	return tr.setNodeMarkup(pos, node.type, nodeAttrs, node.marks);
}

export function createIndentCommand({
	delta,
	types,
}: {
	delta: number;
	types: string[];
}): Command {
	return ({ state, dispatch, editor }) => {
		const { selection } = state;
		let { tr } = state;
		tr = tr.setSelection(selection);
		tr = updateIndentLevel(tr, delta, types, editor);

		if (tr.docChanged) {
			dispatch?.(tr);
			return true;
		}

		return false;
	};
}

export function getCssUnitWithDefault(
	value?: string | number,
	defaultUnit = 'px',
) {
	if (!value) return value;

	const stringValue = isNumber(value) ? String(value) : value;

	const num = Number.parseFloat(stringValue);
	const unitMatch = stringValue.match(/[%a-z]+$/i);
	const unit = unitMatch ? unitMatch[0] : defaultUnit;

	return Number.isNaN(num) ? value : num + unit;
}
