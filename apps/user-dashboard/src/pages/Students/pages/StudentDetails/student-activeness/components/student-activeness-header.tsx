import {
	FormControl,
	FormField,
	FormItem,
	FormMessage,
	RangePickerWithPresets,
} from '@esm-front/shared-ui';
import { parseAsString, useQueryState } from 'nuqs';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StudentTabHeader } from '../../_components/student-tab-header';
import type { StudentActivenessSchema } from '../schema';
import { FilterActivenessGroup } from './fields/filter-activeness-group';

interface Props {
	total?: number;
}

export function StudentActivenessHeader({ total }: Props) {
	const { t } = useTranslation();
	const { control } = useFormContext<StudentActivenessSchema>();

	const [, setFromDate] = useQueryState('from_date', parseAsString);
	const [, setToDate] = useQueryState('to_date', parseAsString);

	return (
		<StudentTabHeader
			title={t("Talaba faolligi ro'yxati")}
			count={total}
			countLabel={t('dars')}
			filters={
				<>
					<div className="w-full md:w-max">
						<FormField
							control={control}
							name="date"
							render={({ field }) => (
								<FormItem className="w-full">
									<FormControl>
										<RangePickerWithPresets
											onUpdate={(currentValues) => {
												const {
													range: { from, to },
												} = currentValues;
												if (!from || !to) {
													setFromDate(null);
													setToDate(null);
													return;
												}
												setFromDate(from?.toISOString() || null);
												setToDate(to?.toISOString() || null);
												field.onChange({ from, to });
											}}
											removeRangeOnQuery={true}
											initialDateFrom={field.value?.from}
											initialDateTo={field.value?.to}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>
					<div className="w-full md:w-52">
						<FilterActivenessGroup control={control} />
					</div>
				</>
			}
		/>
	);
}
