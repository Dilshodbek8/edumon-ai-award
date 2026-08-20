import type { HighlightArea } from '@react-pdf-viewer/highlight';

export interface DocumentNote {
	id: number;
	content: string;
	highlightAreas: HighlightArea[];
	quote: string;
	pageIndex: number;
	createdAt: Date;
}
