import type { ClassNamesConfig } from 'react-select';

export interface OptionType {
	label: string;
	value: string | number;
	isDisabled?: boolean;
}

export type TSelectEvent = string | string[] | undefined | number | number[];

type CustomProps = {
	/**
	 * Array of options to be displayed in the select dropdown.
	 * Each option should be an object of type `OptionType`.
	 */
	options?: OptionType[];

	/**
	 * Enables multiple selection mode if set to `true`.
	 */
	isMulti?: boolean;

	/**
	 * Enables search functionality within the select dropdown if set to `true`.
	 */
	isSearchable?: boolean;

	/**
	 * Allows the selected value(s) to be cleared if set to `true`.
	 */
	isClearable?: boolean;

	/**
	 * Callback function that is called when the selected value changes.
	 * @param e - The selected value or an array of selected values if `isMulti` is enabled.
	 */
	onChange?: (e: TSelectEvent) => void;

	/**
	 * The currently selected value(s).
	 */
	value?: string | string[] | undefined | number;

	/**
	 * Placeholder text displayed when no option is selected.
	 */
	placeholder?: string;

	/**
	 * Displays a loading indicator if set to `true`.
	 */
	isLoading?: boolean;

	/**
	 * Additional CSS class names to apply to the select component.
	 */
	className?: string;

	/**
	 * Disables the select component if set to `true`.
	 */
	isDisabled?: boolean;

	/**
	 * Function to determine if an option is disabled.
	 * @param option - The option to check.
	 * @returns `true` if the option is disabled, otherwise `false`.
	 */
	isOptionDisabled?: (option: OptionType) => boolean;

	/**
	 * The placement of the menu.
	 * Can be "auto", "bottom", or "top".
	 */
	menuPlacement?: 'auto' | 'bottom' | 'top';

	/**
	 * Array of default selected options.
	 */
	defaultValues?: OptionType[];

	/**
	 * Custom class names to override the default class names.
	 */
	classNames?: ClassNamesConfig;

	/**
	 * Custom navigate url for create new option
	 */
	createURL?: string;

	/**
	 * id for a form attributes manage on label click select and accessibility
	 */
	id?: string;

	/**
	 * input id for form attributes manage on label click select and accessibility
	 */
	inputId?: string;

	/**
	 * Refetch function after redirecting
	 * @param refetchAfterRedirect - The refetch function to be called after redirecting.
	 */
	refetchAfterRedirect?: () => void;

	/**
	 * Portal the menu to a DOM element (e.g. document.body) to avoid clipping
	 * by parent overflow containers such as modals or scrollable divs.
	 */
	menuPortalTarget?: HTMLElement | null;
};

export type SelectProps = CustomProps;
