import type { InputHTMLAttributes } from 'react';

/**
 * Props for the SearchInputComponent.
 *
 * @property iconProps - Flags to control the display of the search icon on the left and/or right.
 * @property placeholder - Placeholder text for the input element.
 * @property className - Additional CSS classes for custom styling.
 */
export interface SearchInputProps
	extends InputHTMLAttributes<HTMLInputElement> {
	iconProps?: {
		/** If true, shows the search icon on the left side */
		left?: boolean;
		/** If true, shows the search icon on the right side */
		right?: boolean;
	};
	placeholder?: string;
	className?: string;
}

/**
 * Extended AbortController with an optional property to track consecutive empty searches.
 */
export interface CustomAbortController extends AbortController {
	consecutiveEmptySearches?: number;
}
