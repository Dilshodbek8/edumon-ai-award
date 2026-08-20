import type { ControllerRenderProps } from 'react-hook-form';

/**
 * Interface representing the properties for the SelectAllBranches component.
 */
export interface SelectAllBranchesProps<TFieldName extends string = string>
	extends React.HTMLAttributes<HTMLDivElement> {
	/**
	 * The id of the component.
	 */
	id?: string;

	/**
	 * The field object from react-hook-form's Controller.
	 */
	field: ControllerRenderProps<any, TFieldName>;

	/**
	 * Array of options to be displayed in the select dropdown.
	 * Each option should be an object with a label and value.
	 */
	options: Array<{ label: string; value: string | number }>;

	/**
	 * Disables the select component if set to `true`.
	 */
	disabled?: boolean;

	/**
	 * The label text for the select component.
	 */
	label?: string;

	/**
	 * Array of default selected values.
	 */
	defaultValue?: string[];
}
