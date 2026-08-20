import type { FormElementInstance } from '../_components/FormElements';
export function checkElementsSave(
	elements: FormElementInstance[],
	contentJSON: FormElementInstance[],
): boolean {
	if (elements.length !== contentJSON.length) {
		return true; // Different lengths indicate changes
	}

	for (let i = 0; i < elements.length; i++) {
		if (elements[i].id !== contentJSON[i].id) {
			return true; // IDs differ
		}

		// Compare extraAttributes deeply
		if (
			JSON.stringify(elements[i].extraAttributes) !==
			JSON.stringify(contentJSON[i].extraAttributes)
		) {
			return true;
		}
	}

	return false; // No differences detected
}
