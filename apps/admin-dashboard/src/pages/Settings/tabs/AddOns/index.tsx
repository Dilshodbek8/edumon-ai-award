import { useTranslationHook } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import {
	BillingInterval,
	useAddOnControllerFindAllAddOns,
	useCurrencyControllerGetResource,
	usePlanUsageTypeControllerFindAll,
} from '@esm-front/shared';
import { Form, type OptionType } from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type {
	CurrencyEntity,
	TAddOnsDto,
	TPlanUsageType,
} from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import AddOnsDataTable from './components/add-ons-data-table';
import AddOnsDrawer from './components/add-ons-drawer';
import AddOnsHeader from './components/add-ons-header';
import AddOnsRefiner from './components/addons-refiner';
import addOnsSchema, { type TAddOnsSchema } from './schema';

const billingIntervalValues = Object.values(BillingInterval) as [
	BillingInterval,
	...BillingInterval[],
];

export default function AddOns() {
	const { t } = useTranslation();
	const { translate } = useTranslationHook();

	const [isOpen, setIsOpen] = useState(false);

	const [currencyRefiner, setCurrencyRefiner] = useQueryState('currencyRefiner', parseAsString);
	const [planUsageTypesRefiner, setPlanUsageTypesRefiner] = useQueryState('planUsageTypesRefiner', parseAsString);

	const { data: addOns, isLoading } = useAddOnControllerFindAllAddOns<
		Array<TAddOnsDto>
	>(
		{
			currency_id: currencyRefiner ?? undefined,
			usage_type_id: planUsageTypesRefiner ?? undefined,
		},
		{
			query: {
				queryKey: [
					'add-ons',
					{
						currency_id: currencyRefiner,
						usage_type_id: planUsageTypesRefiner,
					},
				],
			},
		},
	);

	const form = useForm<TAddOnsSchema>({
		resolver: zodResolver(addOnsSchema(t)),
		mode: 'onChange',
		defaultValues: {
			billing_interval: billingIntervalValues[0],
			credits_per_period: undefined,
			price: undefined,
			is_recurring: false,
			quantity: undefined,
			usage_type_id: undefined,
			currency_id: undefined,
			name_uz: '',
			name_ru: '',
			name_en: '',
			description_uz: '',
			description_ru: '',
			description_en: '',
			planUsageTypesRefiner: undefined,
			currencyIdentifier: undefined,
		},
	});

	const hasFilterParams = [currencyRefiner, planUsageTypesRefiner].some(Boolean);

	const [refinerOpen, setRefinerOpen] = useState(hasFilterParams || false);

	const { data: planUsageTypes, isLoading: isLoadingPlanUsageTypes } =
		usePlanUsageTypeControllerFindAll<Array<TPlanUsageType>>({
			query: {
				queryKey: ['plan-usage-types'],
			},
		});

	const { data: currency, isLoading: isLoadingCurrency } =
		useCurrencyControllerGetResource<APIResponse<CurrencyEntity>>(
			{
				page: PAGE_START,
				take: TAKE_DATA_LIMIT,
			},
			{
				query: {
					queryKey: ['currencies', { page: PAGE_START, take: TAKE_DATA_LIMIT }],
				},
			},
		);

	const planUsageTypeOptions: OptionType[] = useMemo(() => {
		if (!planUsageTypes || !planUsageTypes.length) return [];
		return (
			planUsageTypes?.map((item) => ({
				value: item.id,
				label: translate(item, 'description'),
			})) || []
		);
	}, [planUsageTypes]) as OptionType[];

	const currencyOptions: OptionType[] = useMemo(() => {
		if (!currency || !currency.data.length) return [];
		return (
			currency.data?.map((item) => ({
				value: item.currency_code,
				label: translate(item, 'currency_name'),
			})) || []
		);
	}, [currency]) as OptionType[];

	function resetFilter() {
		setRefinerOpen(false);
		setPlanUsageTypesRefiner(null);
		setCurrencyRefiner(null);
		form.reset();
	}

	console.log(currencyRefiner);

	useEffect(() => {
		form.reset({
			planUsageTypesRefiner: planUsageTypesRefiner ?? undefined,
			currencyIdentifier: currencyRefiner ?? undefined,
		});
	}, [planUsageTypesRefiner, currencyRefiner]);

	return (
		<Form {...form}>
			<div className="flex flex-col gap-2">
				<AddOnsDrawer
					planUsageTypes={planUsageTypes || []}
					isOpen={isOpen}
					setIsOpen={setIsOpen}
					currency={currency as APIResponse<CurrencyEntity>}
					isLoadingCurrency={isLoadingCurrency}
					isLoadingPlanUsageTypes={isLoadingPlanUsageTypes}
				/>
				<AddOnsHeader
					total={addOns?.length || 0}
					setOpen={setIsOpen}
					setRefinerOpen={setRefinerOpen}
				/>

				{refinerOpen && (
					<AddOnsRefiner
						resetFilter={resetFilter}
						planUsageTypeOptions={planUsageTypeOptions}
						isLoadingPlanUsageTypes={isLoadingPlanUsageTypes}
						currencyOptions={currencyOptions}
						isLoadingCurrency={isLoadingCurrency}
					/>
				)}

				<AddOnsDataTable
					data={addOns || []}
					isLoading={isLoading}
					setIsOpen={setIsOpen}
				/>
			</div>
		</Form>
	);
}
