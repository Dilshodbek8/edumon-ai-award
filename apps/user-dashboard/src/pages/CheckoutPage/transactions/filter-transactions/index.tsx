import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { useTransactionTypesControllerGetTransactionTypes } from '@esm-front/shared';
import {
	type FilterChip,
	FilterPanel,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Label,
	RangePickerWithPresets,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type {
	CashType,
	TransactionsCategory,
	TransactionsTypes,
} from '@esm-front/shared/types';
import { getDefaultDateRange } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import useUserStore from '../../../../store/useUserDataStore';
import ExportTransactionsPdf from '../export-pdf';
import {
	type TransactionFilterSchema,
	transactionFilterSchema,
} from './schema';

interface Props {
	isLoading: boolean;
	categories: TransactionsCategory[] | undefined;
	cashRegisterResult: CashType[] | undefined;
	open: boolean;
}

export function TransactionsFilter({
	categories,
	isLoading,
	open,
	cashRegisterResult,
}: Props) {
	const { t } = useTranslation();

	const { userData } = useUserStore();
	const [filter_cash, setFilterCash] = useQueryState(
		'filter_cash',
		parseAsString,
	);
	const [filter_type, setFilterType] = useQueryState(
		'filter_type',
		parseAsString,
	);
	const [selectedCategory, setSelectedCategory] = useQueryState(
		'selectedCategory',
		parseAsString,
	);
	const [from_date, setFromDate] = useQueryState('from_date', parseAsString);
	const [to_date, setToDate] = useQueryState('to_date', parseAsString);

	const { data, isLoading: transactionTypeLoading } =
		useTransactionTypesControllerGetTransactionTypes<
			APIResponse<TransactionsTypes>
		>(
			{
				branch_id: userData?.active_branch_id as string,
			},
			{
				query: {
					enabled: !!open,
				},
			},
		);

	const cashRegisterOptions = useCreateSelectOptions(cashRegisterResult, {
		labelKey: 'name',
		valueKey: 'id',
	});

	// Stable for the component lifetime — the reset effect depends on these.
	const { from_date: defaultFromDate, to_date: defaultToDate } = useMemo(
		() => getDefaultDateRange(),
		[],
	);

	const form = useForm<TransactionFilterSchema>({
		resolver: zodResolver(transactionFilterSchema(t)),
		mode: 'onChange',
		defaultValues: {
			date: {
				from: from_date ? new Date(from_date) : defaultFromDate,
				to: to_date ? new Date(to_date) : defaultToDate,
			},
		},
	});

	const { control, reset, setValue } = form;

	const categoryOptions = useCreateSelectOptions(categories, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	const transactionTypeOptions = useCreateSelectOptions(data?.data, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	// Reset form when filter params change
	useEffect(() => {
		reset({
			cash_register_id: filter_cash ?? undefined,
			transaction_type_id: filter_type ?? undefined,
			transactions_category_id: selectedCategory ?? undefined,
			date: {
				from: from_date ? new Date(from_date) : defaultFromDate,
				to: to_date ? new Date(to_date) : defaultToDate,
			},
		});
	}, [filter_cash, filter_type, selectedCategory, from_date, to_date]);

	// Active filter chips — one pill per active URL param, click × to clear it
	const activeChips = useMemo<FilterChip[]>(() => {
		const chips: FilterChip[] = [];
		if (filter_cash) {
			chips.push({
				key: 'filter_cash',
				label: t('Xamyon'),
				onRemove: () => {
					setFilterCash(null);
					setValue('cash_register_id', undefined);
				},
			});
		}
		if (filter_type) {
			chips.push({
				key: 'filter_type',
				label: t('Tranzaksiya turi'),
				onRemove: () => {
					setFilterType(null);
					setValue('transaction_type_id', undefined);
				},
			});
		}
		if (selectedCategory) {
			chips.push({
				key: 'selectedCategory',
				label: t('Tranzaksiya toifasi'),
				onRemove: () => {
					setSelectedCategory(null);
					setValue('transactions_category_id', undefined);
				},
			});
		}
		return chips;
	}, [
		filter_cash,
		filter_type,
		selectedCategory,
		t,
		setFilterCash,
		setFilterType,
		setSelectedCategory,
		setValue,
	]);

	const clearAll = useCallback(() => {
		setFilterCash(null);
		setFilterType(null);
		setSelectedCategory(null);
		setValue('cash_register_id', undefined);
		setValue('transaction_type_id', undefined);
		setValue('transactions_category_id', undefined);
	}, [setFilterCash, setFilterType, setSelectedCategory, setValue]);

	return (
		<Form {...form}>
			<FilterPanel activeChips={activeChips} onClearAll={clearAll}>
				<div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-5">
					<FormField
						control={control}
						name="date"
						render={({ field }) => {
							return (
								<FormItem className="w-full space-y-0.5">
									<Label className="text-xs">
										{t('Sana')} <span className="text-red-500">*</span>
									</Label>
									<FormControl>
										<RangePickerWithPresets
											initialDateFrom={field.value?.from}
											initialDateTo={field.value?.to}
											removeRangeOnQuery={true}
											onUpdate={(currentState) => {
												if (!currentState?.range?.to) return;
												if (currentState?.range?.from && currentState?.range?.to) {
													setFromDate(currentState.range?.from?.toISOString());
													setToDate(currentState.range.to?.toISOString());
													field.onChange(currentState);
												} else {
													setFromDate(null);
													setToDate(null);
												}
											}}
											resetToDefaultRange={true}
										/>
									</FormControl>
								</FormItem>
							);
						}}
					/>
					<FormField
						name="cash_register_id"
						control={control}
						render={({ field }) => (
							<FormItem className="w-full space-y-0.5">
								<FormLabel htmlFor="cash-registers" className="text-xs">
									{t('Xamyon')}
								</FormLabel>
								<FormControl>
									<ReactSelect
										isClearable={true}
										isSearchable={true}
										options={cashRegisterOptions}
										inputId="cash-registers"
										{...field}
										onChange={(value) => {
											if (!value) {
												setFilterCash(null);
												field.onChange(undefined);
											} else {
												setFilterCash(String(value));
												field.onChange(value);
											}
										}}
										placeholder={t('Xamyonni tanlang')}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						name="transaction_type_id"
						control={control}
						render={({ field }) => (
							<FormItem className="w-full space-y-0.5">
								<FormLabel htmlFor="transaction-types" className="text-xs">
									{t('Tranzaksiya turi')}
								</FormLabel>
								<FormControl>
									<ReactSelect
										value={String(field.value)}
										inputId="transaction-types"
										onChange={(val) => {
											if (!val) {
												setFilterType(null);
												field.onChange(undefined);
											} else {
												setFilterType(String(val));
												field.onChange(String(val));
											}
										}}
										isClearable={true}
										isSearchable={true}
										isLoading={transactionTypeLoading}
										options={transactionTypeOptions}
										placeholder={t('Tranzaksiya turi tanlang')}
									/>
								</FormControl>
							</FormItem>
						)}
					/>
					<FormField
						name="transactions_category_id"
						control={control}
						render={({ field }) => (
							<FormItem className="w-full space-y-0.5">
								<FormLabel htmlFor="transactions-category" className="text-xs">
									{t('Tranzaksiya toifasi')}
								</FormLabel>
								<FormControl>
									<ReactSelect
										isClearable={true}
										isSearchable={true}
										isLoading={isLoading}
										options={categoryOptions}
										inputId="transactions-category"
										value={String(field.value)}
										onChange={(val) => {
											if (!val) {
												setSelectedCategory(null);
												field.onChange(undefined);
											} else {
												setSelectedCategory(String(val));
												field.onChange(String(val));
											}
										}}
										placeholder={t('Kategoriyani kirting')}
									/>
								</FormControl>
							</FormItem>
						)}
					/>
					<div className="flex items-end justify-end md:col-span-2 lg:col-span-1">
						<ExportTransactionsPdf />
					</div>
				</div>
			</FilterPanel>
		</Form>
	);
}
