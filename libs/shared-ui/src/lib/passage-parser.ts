export interface ParagraphMarker {
	label: string; // "A", "B", "C"
	position: number; // Character position in HTML
	content: string; // Paragraph HTML after marker
	questionId?: string;
	questionNumber?: number;
	correctAnswer?: string;
}

export interface ValidationResult {
	valid: boolean;
	message?: string;
	markers?: ParagraphMarker[];
}

export function detectParagraphMarkers(content: string): ParagraphMarker[] {
	const markers: ParagraphMarker[] = [];

	// Regex to find [HEADING: X] markers (case-insensitive)
	const regex = /\[HEADING:\s*([A-Z])\]/gi;

	let match: RegExpExecArray | null;
	while ((match = regex.exec(content)) !== null) {
		const label = match[1].toUpperCase();
		const position = match.index;

		// Extract content from this marker to next marker (or end)
		const nextMarkerPos = content.indexOf(
			'[HEADING:',
			position + match[0].length,
		);
		const endPos = nextMarkerPos === -1 ? content.length : nextMarkerPos;
		const paragraphContent = content.substring(position, endPos);

		markers.push({
			label,
			position,
			content: paragraphContent,
		});
	}

	return markers;
}

export function extractParagraphContent(
	content: string,
	startPos: number,
): string {
	// Find next marker or end of content
	const nextMarkerPos = content.indexOf('[HEADING:', startPos + 1);
	const endPos = nextMarkerPos === -1 ? content.length : nextMarkerPos;

	return content.substring(startPos, endPos).trim();
}

export function validateHeadingMarkers(
	content: string,
	questionCount: number,
): ValidationResult {
	const markers = detectParagraphMarkers(content);

	if (markers.length === 0) {
		return {
			valid: false,
			message:
				'No paragraph markers found. Add markers like [HEADING: A], [HEADING: B] in your passage.',
		};
	}

	if (markers.length !== questionCount) {
		return {
			valid: false,
			message: `Found ${markers.length} paragraph markers but ${questionCount} questions. They must match.`,
			markers,
		};
	}

	// Check for duplicate labels
	const labels = markers.map((m) => m.label);
	const duplicates = labels.filter(
		(label, index) => labels.indexOf(label) !== index,
	);

	if (duplicates.length > 0) {
		return {
			valid: false,
			message: `Duplicate paragraph labels found: ${duplicates.join(', ')}. Each paragraph must have a unique label.`,
			markers,
		};
	}

	return {
		valid: true,
		markers,
	};
}

export function stripHtmlTags(html: string): string {
	return html.replace(/<[^>]+>/g, '').trim();
}
