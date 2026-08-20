// Import diagram types from the Tiptap extension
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

/**
 * Converts diagram data from shared_options back into HTML format for the editor
 * Used when loading existing tests in edit mode
 */
export function convertDiagramDataToHTML(diagramData: DiagramData): string {
	const diagramItemsJson = JSON.stringify(diagramData.diagramItems);
	const minQuestion = Math.min(
		...diagramData.diagramItems.map((item: DiagramItem) => item.questionNumber),
	);
	const maxQuestion = Math.max(
		...diagramData.diagramItems.map((item: DiagramItem) => item.questionNumber),
	);

	// Create HTML with diagram node attributes
	return `<img src="${diagramData.imageUrl}" alt="${diagramData.imageAlt || ''}" data-diagram-items='${diagramItemsJson}' data-start-question="${minQuestion}" data-end-question="${maxQuestion}" />`;
}

/**
 * Extracts diagram data from Tiptap editor HTML content
 * Parses the diagram node and returns structured data for shared_options
 */
export function extractDiagramDataFromHTML(html: string): DiagramData | null {
	if (!html) return null;

	// Create a temporary DOM element to parse HTML
	const parser = new DOMParser();
	const doc = parser.parseFromString(html, 'text/html');

	// Find the diagram labelling image element
	const diagramImg = doc.querySelector('img[data-diagram-items]');
	if (!diagramImg) return null;

	const src = diagramImg.getAttribute('src');
	const alt = diagramImg.getAttribute('alt');
	const diagramItemsStr = diagramImg.getAttribute('data-diagram-items');
	const startQuestion = parseInt(
		diagramImg.getAttribute('data-start-question') || '1',
	);

	if (!src || !diagramItemsStr) return null;

	try {
		const diagramItems = JSON.parse(diagramItemsStr);

		// Calculate question number range from diagram items
		const questionNumbers = diagramItems.map((item: any) => item.questionNumber);
		const minQuestion = Math.min(...questionNumbers, startQuestion);
		const maxQuestion = Math.max(...questionNumbers, startQuestion);

		// Build DiagramData object
		const diagramData: DiagramData = {
			questionNumber: minQuestion,
			points: 1, // Default, can be customized per question
			imageUrl: src,
			imageAlt: alt || undefined,
			diagramItems: diagramItems.map((item: any) => ({
				id: item.id || null,
				questionNumber: item.questionNumber,
				x: item.x,
				y: item.y,
				width: item.width || 0.15,
			})),
		};

		return diagramData;
	} catch (error) {
		console.error('Failed to parse diagram data:', error);
		return null;
	}
}

/**
 * Check if diagram data has changed meaningfully
 */
export function hasDiagramDataChanged(
	oldData: DiagramData | null | undefined,
	newData: DiagramData | null | undefined,
): boolean {
	if (!oldData && !newData) return false;
	if (!oldData || !newData) return true;

	// Compare image URLs
	if (oldData.imageUrl !== newData.imageUrl) return true;

	// Compare diagram items count
	if (oldData.diagramItems.length !== newData.diagramItems.length) return true;

	// Compare each item's coordinates
	for (let i = 0; i < oldData.diagramItems.length; i++) {
		const oldItem = oldData.diagramItems[i];
		const newItem = newData.diagramItems[i];

		if (
			oldItem.questionNumber !== newItem.questionNumber ||
			oldItem.x !== newItem.x ||
			oldItem.y !== newItem.y
		) {
			return true;
		}
	}

	return false;
}
