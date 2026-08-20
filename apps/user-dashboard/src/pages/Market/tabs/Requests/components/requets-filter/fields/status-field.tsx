import { parseAsString, useQueryState } from 'nuqs';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import { productRequestsStatusOptions } from '@esm-front/shared/variables';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { RequestsFormSchema } from '../../../schema';

export const StatusField = () => {
	const { control } = useFormContext<RequestsFormSchema>();
	const [, setFilterType] = useQueryState('filter_type', parseAsString);
	const { t } = useTranslation();
	return (
		<FormField
			control={control}
			name="status"
			render={({ field }) => (
				<FormItem className="relative w-full">
					<FormLabel>{t('Holati')}</FormLabel>
					<FormControl>
						<ReactSelect
							options={productRequestsStatusOptions(t)}
							isClearable
							placeholder={t('Holatini tanlang')}
							isSearchable
							{...field}
							onChange={(value) => {
								setFilterType(value as unknown as string);
								field.onChange(value);
								if (!value) {
									setFilterType(null);
								}
							}}
						/>
					</FormControl>
					<FormMessage />
				</FormItem>
			)}
		/>
	);
};
