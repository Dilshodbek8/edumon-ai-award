import { parseAsString, useQueryState } from 'nuqs';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	RangePickerWithPresets,
} from '@esm-front/shared-ui';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { RequestsFormSchema } from '../../../schema';

export const RequestsRangeField = () => {
	const { t } = useTranslation();
	const { control } = useFormContext<RequestsFormSchema>();
	const [, setFromDate] = useQueryState('from_date', parseAsString);
	const [, setToDate] = useQueryState('to_date', parseAsString);

	return (
		<FormField
			control={control}
			name="date"
			render={({ field }) => (
				<FormItem className="w-max space-y-1">
					<FormLabel className="space-y-1">{t('Sana')}</FormLabel>
					<FormControl>
						<div className="block">
							<RangePickerWithPresets
								removeRangeOnQuery={false}
								initialDateFrom={field.value?.from_date!}
								initialDateTo={field.value?.to_date!}
								align="center"
								popoverPlacement="bottom"
								onUpdate={(values) => {
									if (!values?.range?.to) return;
									if (values?.range?.from && values?.range?.to) {
										setFromDate(values.range?.from?.toISOString() || null);
										setToDate(values.range?.to?.toISOString() || null);
									}
									field.onChange(values.range);
								}}
								resetToDefaultRange={true}
							/>
						</div>
					</FormControl>
					<FormMessage />
				</FormItem>
			)}
		/>
	);
};
