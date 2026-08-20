import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { useCurrencyControllerGetResource } from '@esm-front/shared';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FormNumberInput,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { CurrencyEntity } from '@esm-front/shared/types';
import {
	intervalOptions,
	PAGE_START,
	TAKE_DATA_LIMIT,
} from '@esm-front/shared/variables';
import type { FC } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { CreatePlanSchemaType } from '../schema';

interface Props {
	index: number;
}

export const PlanPrice: FC<Props> = ({ index }) => {
	const { t } = useTranslation();
	const { control } = useFormContext<CreatePlanSchemaType>();

	const { data: currencies, isLoading } = useCurrencyControllerGetResource<
		APIResponse<CurrencyEntity>
	>(
		{
			page: PAGE_START,
			take: TAKE_DATA_LIMIT,
		},
		{
			query: {
				queryKey: [
					'/catalog/currency',
					{ page: PAGE_START, take: TAKE_DATA_LIMIT },
				],
			},
		},
	);

	const currencyOptions = useCreateSelectOptions(currencies?.data, {
		labelKey: 'currency_name_uz',
		valueKey: 'currency_code',
	});

	return (
		<div className="grid w-full items-center gap-4 md:grid-cols-4">
			<FormNumberInput
				control={control}
				name={`prices.${index}.amount`}
				thousandSeparator=" "
				placeholder={t('Enter plan amount')}
				label={t('Toʻlov summasi')}
				isRequired
			/>

			<FormField
				control={control}
				name={`prices.${index}.interval`}
				render={({ field }) => (
					<FormItem className="w-full">
						<FormLabel isRequired>{t('Toʻlov oraligʻi')}</FormLabel>
						<FormControl>
							<ReactSelect
								{...field}
								isClearable
								isSearchable
								placeholder={t('Toʻlov oraligʻini tanlang')}
								options={intervalOptions(t)}
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>
			<FormNumberInput
				control={control}
				name={`prices.${index}.interval_count`}
				placeholder={t('Masalan: 7')}
				label={t('Davomiyligi')}
			/>
			<FormField
				control={control}
				name={`prices.${index}.currency_id`}
				render={({ field }) => (
					<FormItem className="w-full">
						<FormLabel>{t('Valyuta')}</FormLabel>
						<FormControl>
							<ReactSelect
								{...field}
								isClearable
								isSearchable
								placeholder={t('Valyuta tanlang')}
								options={currencyOptions}
								isLoading={isLoading}
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>
		</div>
	);
};
