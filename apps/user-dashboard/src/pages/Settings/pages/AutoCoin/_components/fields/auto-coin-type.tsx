import { useCreateSelectOptions, usePagination } from '@esm-front/shared/hooks';
import { useAutoCoinTypeControllerGetResource } from '@esm-front/shared';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { AutoCoinTypeType } from '@esm-front/shared/types';
import type { Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

export function AutoCoinTypeField({ control }: { control: Control<any> }) {
	const { t } = useTranslation();

	const { page, take } = usePagination();

	const { data, isLoading } = useAutoCoinTypeControllerGetResource<
		APIResponse<AutoCoinTypeType>
	>({
		page,
		take,
	});

	const options = useCreateSelectOptions(data?.data, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	return (
		<FormField
			control={control}
			name="auto_coin_type_id"
			render={({ field }) => (
				<FormItem className="my-2">
					<FormLabel isRequired>{t('Cheklov turi')}</FormLabel>
					<FormControl>
						<ReactSelect
							{...field}
							placeholder={t('Cheklovni tanlang')}
							options={options}
							isClearable={true}
							isSearchable={true}
							isLoading={isLoading}
						/>
					</FormControl>
					<FormMessage />
				</FormItem>
			)}
		/>
	);
}
