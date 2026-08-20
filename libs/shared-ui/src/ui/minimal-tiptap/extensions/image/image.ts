import { fileControllerDelete } from '@esm-front/shared';
import type { ImageOptions } from '@tiptap/extension-image';
import { Image as TiptapImage } from '@tiptap/extension-image';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import type { Editor } from '@tiptap/react';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { nanoid } from 'nanoid';
import {
	filterFiles,
	type FileError,
	type FileValidationOptions,
} from '../../utils';
import { ImageViewBlock } from './components/image-view-block';

type ImageAction = 'download' | 'onRemove';

interface DownloadImageCommandProps {
	src: string;
	alt?: string;
}

interface ImageActionProps extends DownloadImageCommandProps {
	action: ImageAction;
}

export type UploadReturnType =
	| string
	| {
			id: string | number;
			src: string;
	  };

interface CustomImageOptions
	extends ImageOptions,
		Omit<FileValidationOptions, 'allowBase64'> {
	uploadFn?: (file: File, editor: Editor) => Promise<UploadReturnType>;
	onActionError?: (error: Error, props: ImageActionProps) => void;
	downloadImage?: (
		props: ImageActionProps,
		options: CustomImageOptions,
	) => Promise<void>;
	onValidationError?: (errors: FileError[]) => void;
	readOnly?: boolean;
	organizationId?: string;
}

declare module '@tiptap/react' {
	interface Commands<ReturnType> {
		setImages: {
			setImages: (
				attrs: { src: string | File; alt?: string; title?: string }[],
			) => ReturnType;
		};
		downloadImage: {
			downloadImage: (attrs: DownloadImageCommandProps) => ReturnType;
		};
		onRemove: {
			onRemove: (attrs: DownloadImageCommandProps) => ReturnType;
		};
	}
}

const handleError = (
	error: unknown,
	props: ImageActionProps,
	errorHandler?: (error: Error, props: ImageActionProps) => void,
): void => {
	const typedError = error instanceof Error ? error : new Error('Unknown error');
	errorHandler?.(typedError, props);
};

const handleDataUrl = (src: string): { blob: Blob; extension: string } => {
	const [header, base64Data] = src.split(',');
	const mimeType = header.split(':')[1].split(';')[0];
	const extension = mimeType.split('/')[1];
	const byteCharacters = atob(base64Data);
	const byteArray = new Uint8Array(byteCharacters.length);
	for (let i = 0; i < byteCharacters.length; i++) {
		byteArray[i] = byteCharacters.charCodeAt(i);
	}
	const blob = new Blob([byteArray], { type: mimeType });
	return { blob, extension };
};

const handleImageUrl = async (
	src: string,
): Promise<{ blob: Blob; extension: string }> => {
	const response = await fetch(src);
	if (!response.ok) throw new Error('Failed to fetch image');
	const blob = await response.blob();
	const extension = blob.type.split(/\/|\+/)[1];
	return { blob, extension };
};

const fetchImageBlob = async (
	src: string,
): Promise<{ blob: Blob; extension: string }> => {
	return src.startsWith('data:') ? handleDataUrl(src) : handleImageUrl(src);
};

const saveImage = async (
	blob: Blob,
	name: string,
	extension: string,
): Promise<void> => {
	const imageURL = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = imageURL;
	link.download = `${name}.${extension}`;
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
	URL.revokeObjectURL(imageURL);
};

const downloadImage = async (
	props: ImageActionProps,
	options: CustomImageOptions,
): Promise<void> => {
	const { src, alt } = props;
	const potentialName = alt || 'image';

	try {
		const { blob, extension } = await fetchImageBlob(src);
		const savedImage = await saveImage(blob, potentialName, extension);
		console.log(savedImage);
		return savedImage;
	} catch (error) {
		handleError(error, { ...props, action: 'download' }, options.onActionError);
	}
};

export const Image = TiptapImage.extend<CustomImageOptions>({
	atom: true,

	addOptions() {
		return {
			...this.parent?.(),
			allowedMimeTypes: [],
			maxFileSize: 0,
			uploadFn: undefined,
			downloadImage: undefined,
			readOnly: false,
			organizationId: undefined,
		};
	},

	addAttributes() {
		return {
			src: {
				default: null,
			},
			align: {
				default: 'center',
				renderHTML: (attributes) => {
					return {
						'data-align': attributes.align,
					};
				},
				parseHTML: (element) => element.getAttribute('data-align') || 'center',
			},
			alt: {
				default: null,
			},
			title: {
				default: null,
			},
			id: {
				default: null,
			},
			fileId: {
				default: null,
			},
			width: {
				default: null,
			},
			height: {
				default: null,
			},
			fileName: {
				default: null,
			},
			organizationId: {
				default: undefined,
			},
			readOnly: {
				default: false,
			},
		};
	},

	addCommands() {
		return {
			setImages:
				(attrs) =>
				({ commands }) => {
					const [validImages, errors] = filterFiles(attrs, {
						allowedMimeTypes: this.options.allowedMimeTypes,
						maxFileSize: this.options.maxFileSize,
						allowBase64: this.options.allowBase64,
					});

					if (errors.length > 0 && this.options.onValidationError) {
						this.options.onValidationError(errors);
					}

					if (validImages.length > 0) {
						return commands.insertContent(
							validImages.map((image) => {
								if (image.src instanceof File) {
									const blobUrl = URL.createObjectURL(image.src);
									const id = nanoid();

									return {
										type: this.type.name,
										attrs: {
											id,
											src: blobUrl,
											alt: image.alt,
											title: image.title,
											fileName: image.src.name,
											organizationId: this.options.organizationId,
										},
									};
								}
								return {
									type: this.type.name,
									attrs: {
										id: nanoid(),
										src: image.src,
										alt: image.alt,
										title: image.title,
										fileName: null,
										organizationId: this.options.organizationId,
									},
								};
							}),
						);
					}

					return false;
				},

			downloadImage: (attrs) => () => {
				const downloadFunc = this.options.downloadImage || downloadImage;
				void downloadFunc({ ...attrs, action: 'download' }, this.options);
				return true;
			},
		};
	},

	addNodeView() {
		return ReactNodeViewRenderer(ImageViewBlock, {
			className: 'block-node',
		});
	},

	addProseMirrorPlugins() {
		const { uploadFn, allowedMimeTypes, maxFileSize, allowBase64, onValidationError, organizationId } = this.options;
		const editor = this.editor;
		const imageType = this.type;

		const uploadAndInsert = async (file: File, insertPos?: number) => {
			if (!uploadFn) return;

			const [, errors] = filterFiles(
				[{ src: file }],
				{ allowedMimeTypes, maxFileSize, allowBase64 },
			);
			if (errors.length > 0) {
				onValidationError?.(errors);
				return;
			}

			const id = nanoid();
			const blobUrl = URL.createObjectURL(file);

			if (insertPos !== undefined) {
				editor.view.dispatch(
					editor.state.tr.insert(insertPos, imageType.create({
						id, src: blobUrl, fileName: file.name, organizationId,
					})),
				);
			} else {
				editor.chain().focus().insertContent({
					type: imageType.name,
					attrs: { id, src: blobUrl, fileName: file.name, organizationId },
				}).run();
			}

			try {
				const result = await uploadFn(file, editor);
				const src = typeof result === 'string' ? result : result.src;
				const newId = typeof result === 'string' ? id : result.id;

				editor.state.doc.descendants((node, pos) => {
					if (node.type === imageType && node.attrs.id === id) {
						editor.view.dispatch(
							editor.state.tr.setNodeMarkup(pos, undefined, {
								...node.attrs, src, id: newId, fileId: newId,
							}),
						);
						URL.revokeObjectURL(blobUrl);
						return false;
					}
				});
			} catch {
				editor.state.doc.descendants((node, pos) => {
					if (node.type === imageType && node.attrs.id === id) {
						editor.view.dispatch(
							editor.state.tr.delete(pos, pos + node.nodeSize),
						);
						URL.revokeObjectURL(blobUrl);
						return false;
					}
				});
			}
		};

		return [
			new Plugin({
				key: new PluginKey('imageDeleteTracker'),
				appendTransaction(transactions, oldState, newState) {
					for (const tr of transactions) {
						if (!tr.docChanged) continue;

						const oldFileIds = new Set<string>();
						oldState.doc.descendants((node) => {
							if (node.type === imageType && node.attrs.fileId) {
								oldFileIds.add(node.attrs.fileId);
							}
						});

						const newFileIds = new Set<string>();
						newState.doc.descendants((node) => {
							if (node.type === imageType && node.attrs.fileId) {
								newFileIds.add(node.attrs.fileId);
							}
						});

						for (const fileId of oldFileIds) {
							if (!newFileIds.has(fileId)) {
								fileControllerDelete(fileId).catch((error) => {
									console.error('Failed to delete file:', error);
								});
							}
						}
					}
					return null;
				},
			}),
			new Plugin({
				key: new PluginKey('imageUploadPasteDrop'),
				props: {
					handlePaste(view, event) {
						if (!uploadFn) return false;
						const files = Array.from(event.clipboardData?.files || []);
						const imageFiles = files.filter(f => f.type.startsWith('image/'));
						if (imageFiles.length === 0) return false;

						event.preventDefault();
						imageFiles.forEach(file => uploadAndInsert(file));
						return true;
					},

					handleDrop(view, event) {
						if (!uploadFn) return false;
						const files = Array.from(event.dataTransfer?.files || []);
						const imageFiles = files.filter(f => f.type.startsWith('image/'));
						if (imageFiles.length === 0) return false;

						event.preventDefault();
						const coords = view.posAtCoords({ left: event.clientX, top: event.clientY });
						const insertPos = coords?.pos;
						imageFiles.forEach(file => uploadAndInsert(file, insertPos));
						return true;
					},
				},
			}),
		];
	},
});
