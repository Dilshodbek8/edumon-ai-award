import {
	FlexibleDateRangePicker,
	FormControl,
	FormField,
	FormItem,
} from '@esm-front/shared-ui';
import { useFormContext } from 'react-hook-form';
import { parseAsString, useQueryState } from 'nuqs';
import type { SalaryFilterTypeSchema } from '../schema';

export default function SalaryFilter() {
	const [, setFromDate] = useQueryState('from_date', parseAsString);
	const [, setToDate] = useQueryState('to_date', parseAsString);
	const { control } = useFormContext<SalaryFilterTypeSchema>();

	return (
		<FormField
			control={control}
			name="date"
			render={({ field }) => {
				return (
					<FormItem className="lg:w-full w-max space-y-1">
						<FormControl>
							<FlexibleDateRangePicker
								removeRangeOnQuery={true}
								range={{ from: field.value?.from!, to: field.value?.to! }}
								onChange={(values) => {
									if (!values?.from || !values?.to) {
										setFromDate(null);
										setToDate(null);
									} else {
										setFromDate(values?.from?.toISOString() ?? null);
										setToDate(values?.to?.toISOString() ?? null);
									}
									field.onChange(values);
								}}
							/>
						</FormControl>
					</FormItem>
				);
			}}
		/>
	);
}
