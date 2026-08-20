import {
	FlexibleDateRangePicker,
	FormControl,
	FormField,
	FormItem,
} from '@esm-front/shared-ui';
import { useFormContext } from 'react-hook-form';
import { parseAsString, useQueryState } from 'nuqs';
import type { TRequestDemoFilter } from '../_schema';

export default function RequestDemoRefiner() {
	const [, setFromDate] = useQueryState('from_date', parseAsString);
	const [, setToDate] = useQueryState('to_date', parseAsString);
	const { control } = useFormContext<TRequestDemoFilter>();
	return (
		<FormField
			control={control}
			name="date"
			render={({ field }) => {
				return (
					<FormItem className="w-max space-y-1">
						<FormControl>
							<FlexibleDateRangePicker
								removeRangeOnQuery={true}
								range={{
									from: field.value?.from_date!,
									to: field.value?.to_date!,
								}}
								onChange={(values) => {
									if (values?.from && values?.to) {
										setFromDate(values.from.toISOString());
										setToDate(values.to.toISOString());
									}
									field.onChange({
										from_date: values.from,
										to_date: values.to,
									});
								}}
							/>
						</FormControl>
					</FormItem>
				);
			}}
		/>
	);
}
