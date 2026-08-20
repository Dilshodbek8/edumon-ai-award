import { useMemo } from 'react';
import { useTranslationHook } from './useTranslation';

type ConfigType<T extends Record<string, any>> = {
	labelKey: keyof T;
	valueKey: keyof T;
	disabledOptions?: Array<{ label: string; value: string | number }>;
};

type OptionType = {
	label: string;
	value: string | number;
	disabled?: boolean;
};

export function useCreateSelectOptions<T extends Record<string, any>>(
	data: T[] | undefined,
	config: ConfigType<T>,
): OptionType[] {
	const { translate } = useTranslationHook();

	const disabledOptions = useMemo(() => {
		if (
			!Array.isArray(config.disabledOptions) ||
			config.disabledOptions?.length === 0
		) {
			return [];
		}
		return config.disabledOptions.map((item) => ({
			label: item.label,
			value: item.value,
		}));
	}, [config.disabledOptions]);

	return useMemo(() => {
		if (!data) return [];

		return data.map((item) => {
			const labelValue = item[config.labelKey];
			const valueValue = item[config.valueKey];

			const label =
				config.labelKey === 'name_uz'
					? translate(item, 'name')
					: String(labelValue);

			// Ensure the value is either string or number
			const value =
				typeof valueValue === 'string' || typeof valueValue === 'number'
					? valueValue
					: String(valueValue);

			return {
				label,
				value,
				disabled: disabledOptions.some(
					(option) => String(option.value) === String(value),
				),
			};
		});
	}, [data, config.labelKey, config.valueKey, translate, disabledOptions]);
}
