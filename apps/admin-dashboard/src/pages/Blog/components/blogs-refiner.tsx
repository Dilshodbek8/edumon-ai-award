import {
	Button,
	FlexibleDateRangePicker,
	FormControl,
	FormField,
	FormItem,
} from '@esm-front/shared-ui';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import type { TBlogRefiner } from '../schema';

interface BlogsRefinerProps {
	readonly resetFilter: () => void;
}

export default function BlogsRefiner({ resetFilter }: BlogsRefinerProps) {
	const { t } = useTranslation();
	const [, setFromDate] = useQueryState('from_date', parseAsString);
	const [, setToDate] = useQueryState('to_date', parseAsString);
	const { control } = useFormContext<TBlogRefiner>();

	return (
		<div className="flex items-center gap-2">
			<FormField
				control={control}
				name="date"
				render={({ field }) => {
					return (
						<FormItem className="w-max space-y-1">
							<FormControl>
								<FlexibleDateRangePicker
									placeholderText={t('Sanani tanlang')}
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
			<Button variant="secondary" size="md" onClick={resetFilter}>
				{t('Tozalash')}
			</Button>
		</div>
	);
}
