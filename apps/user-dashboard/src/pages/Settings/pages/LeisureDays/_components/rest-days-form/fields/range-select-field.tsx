import {
	FlexibleDateRangePicker,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
} from '@esm-front/shared-ui';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { dayOffFormSchemaType } from '../../../_schema';

export const DayOffRangeSelectField = () => {
	const { control } = useFormContext<dayOffFormSchemaType>();

	const { t } = useTranslation();

	return (
		<FormField
			control={control}
			name="date"
			render={({ field }) => (
				<FormItem className="w-full space-y-1">
					<FormLabel htmlFor="date" isRequired>
						{t('Boshlanish va tugash sanasi')}
					</FormLabel>
					<FormControl>
						<FlexibleDateRangePicker
							range={{ from: field.value?.from!, to: field.value?.to! }}
							onChange={field.onChange}
						/>
					</FormControl>
				</FormItem>
			)}
		/>
	);
};
