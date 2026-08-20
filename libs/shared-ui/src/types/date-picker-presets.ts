/**
 * Interface representing a date range with a start and end date.
 */
export interface DateRange {
	/**
	 * The start date of the range.
	 */
	from: Date;

	/**
	 * The end date of the range.
	 */
	to: Date;
}

/**
 * Interface representing a preset option with a name and label.
 */
export interface Preset {
	/**
	 * The name of the preset.
	 */
	name: string;

	/**
	 * The label of the preset.
	 */
	label: string;
}
