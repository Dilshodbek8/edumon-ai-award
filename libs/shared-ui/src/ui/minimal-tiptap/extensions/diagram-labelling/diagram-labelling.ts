import type { ImageOptions } from '@tiptap/extension-image';
import { Image as TiptapImage } from '@tiptap/extension-image';
import type { Editor } from '@tiptap/react';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { nanoid } from 'nanoid';
import { DiagramViewBlock } from './components/diagram-view-block';

export interface DiagramItem {
	id: string | null;
	questionNumber: number;
	x: number; // 0-1 normalized
	y: number; // 0-1 normalized
	width?: number; // 0-1 normalized
}

export interface DiagramData {
	questionNumber: number;
	points: number;
	imageUrl: string;
	imageAlt?: string;
	diagramItems: DiagramItem[];
}

interface DiagramLabellingOptions extends ImageOptions {
	uploadFn?: (file: File, editor: Editor) => Promise<string>;
	organizationId?: string;
	startQuestionNumber?: number;
	endQuestionNumber?: number;
	onDiagramDataChange?: (data: DiagramData) => void;
}

declare module '@tiptap/react' {
	interface Commands<ReturnType> {
		diagramLabelling: {
			setDiagramLabelling: (attrs: {
				src: string | File;
				startQuestionNumber: number;
				endQuestionNumber: number;
			}) => ReturnType;
			updateDiagramItems: (items: DiagramItem[]) => ReturnType;
		};
	}
}

export const DiagramLabelling = TiptapImage.extend<DiagramLabellingOptions>({
	name: 'diagramLabelling',

	addOptions() {
		return {
			...this.parent?.(),
			uploadFn: undefined,
			organizationId: undefined,
			startQuestionNumber: 1,
			endQuestionNumber: 5,
			onDiagramDataChange: undefined,
		};
	},

	parseHTML() {
		return [
			{
				tag: 'img[data-diagram-items]',
				getAttrs: (dom) => {
					if (typeof dom === 'string') return false;
					const element = dom as HTMLElement;
					// Only parse as DiagramLabelling if it has the diagram data attributes
					return element.hasAttribute('data-diagram-items') ? {} : false;
				},
			},
		];
	},

	addAttributes() {
		return {
			...this.parent?.(),
			src: {
				default: null,
			},
			id: {
				default: () => nanoid(),
			},
			diagramItems: {
				default: [],
				parseHTML: (element) => {
					const data = element.getAttribute('data-diagram-items');
					return data ? JSON.parse(data) : [];
				},
				renderHTML: (attributes) => {
					return {
						'data-diagram-items': JSON.stringify(attributes.diagramItems || []),
					};
				},
			},
			startQuestionNumber: {
				default: 1,
				parseHTML: (element) => {
					return parseInt(element.getAttribute('data-start-question') || '1');
				},
				renderHTML: (attributes) => {
					return {
						'data-start-question': attributes.startQuestionNumber,
					};
				},
			},
			endQuestionNumber: {
				default: 5,
				parseHTML: (element) => {
					return parseInt(element.getAttribute('data-end-question') || '5');
				},
				renderHTML: (attributes) => {
					return {
						'data-end-question': attributes.endQuestionNumber,
					};
				},
			},
			organizationId: {
				default: undefined,
			},
		};
	},

	addCommands() {
		return {
			setDiagramLabelling:
				(attrs) =>
				({ commands }) => {
					if (attrs.src instanceof File) {
						const blobUrl = URL.createObjectURL(attrs.src);
						return commands.insertContent({
							type: this.name,
							attrs: {
								id: nanoid(),
								src: blobUrl,
								fileName: attrs.src.name,
								diagramItems: [],
								startQuestionNumber: attrs.startQuestionNumber,
								endQuestionNumber: attrs.endQuestionNumber,
								organizationId: this.options.organizationId,
							},
						});
					}
					return commands.insertContent({
						type: this.name,
						attrs: {
							id: nanoid(),
							src: attrs.src,
							diagramItems: [],
							startQuestionNumber: attrs.startQuestionNumber,
							endQuestionNumber: attrs.endQuestionNumber,
							organizationId: this.options.organizationId,
						},
					});
				},

			updateDiagramItems:
				(items) =>
				({ state, tr, dispatch }) => {
					const { selection } = state;
					const node = state.doc.nodeAt(selection.from);

					if (node && node.type.name === this.name) {
						if (dispatch) {
							tr.setNodeMarkup(selection.from, undefined, {
								...node.attrs,
								diagramItems: items,
							});
						}
						return true;
					}
					return false;
				},
		};
	},

	addNodeView() {
		return ReactNodeViewRenderer(DiagramViewBlock, {
			className: 'diagram-labelling-node',
		});
	},
});
