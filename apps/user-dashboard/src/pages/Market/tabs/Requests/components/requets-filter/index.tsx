import { parseAsString, useQueryState } from 'nuqs';
import { type FilterChip, FilterPanel, Form } from '@esm-front/shared-ui';
import { getDefaultDateRange } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useBeforeUnload } from 'react-router-dom';
import { type RequestsFormSchema, requestsFormSchema } from '../../schema';
import { RequestsRangeField } from './fields/date-range-field';
import { ProductSelectField } from './fields/product-field';
import { StatusField } from './fields/status-field';

interface RequestsFilterProps {
	open: boolean;
}

export const RequestFilter = ({ open }: RequestsFilterProps) => {
	const { t } = useTranslation();
	const [fromDate, setFromDate] = useQueryState('from_date', parseAsString);
	const [toDate, setToDate] = useQueryState('to_date', parseAsString);
	const [filterType, setFilterType] = useQueryState(
		'filter_type',
		parseAsString,
	);
	const [productId, setProductId] = useQueryState('product_id', parseAsString);

	const { from_date: defaultFromDate, to_date: defaultToDate } =
		getDefaultDateRange();

	const form = useForm<RequestsFormSchema>({
		resolver: zodResolver(requestsFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			date: {
				from_date: fromDate ? new Date(fromDate) : defaultFromDate,
				to_date: toDate ? new Date(toDate) : defaultToDate,
			},
		},
	});

	useEffect(() => {
		form.reset({
			date: {
				from_date: fromDate ? new Date(fromDate) : defaultFromDate,
				to_date: toDate ? new Date(toDate) : defaultToDate,
			},
			product_id: productId ? productId : undefined,
			status: filterType ? filterType : undefined,
		});
	}, [fromDate, toDate, productId, filterType]);

	useBeforeUnload(
		useCallback(
			(event: BeforeUnloadEvent) => {
				if (form.formState.isDirty) {
					event.preventDefault();
					event.returnValue = t("Saqlanmagan o'zgarishlar mavjud");
				}
			},
			[form.formState.isDirty],
		),
	);

	const clearDate = useCallback(() => {
		setFromDate(null);
		setToDate(null);
	}, [setFromDate, setToDate]);

	const clearAll = useCallback(() => {
		setProductId(null);
		setFilterType(null);
		setFromDate(null);
		setToDate(null);
	}, [setProductId, setFilterType, setFromDate, setToDate]);

	const activeChips = useMemo<FilterChip[]>(() => {
		const chips: FilterChip[] = [];
		if (productId) {
			chips.push({
				key: 'product_id',
				label: t('Mahsulot'),
				onRemove: () => setProductId(null),
			});
		}
		if (filterType) {
			chips.push({
				key: 'filter_type',
				label: t('Holati'),
				onRemove: () => setFilterType(null),
			});
		}
		if (fromDate || toDate) {
			chips.push({
				key: 'date',
				label: t('Sana'),
				onRemove: clearDate,
			});
		}
		return chips;
	}, [
		productId,
		filterType,
		fromDate,
		toDate,
		setProductId,
		setFilterType,
		clearDate,
		t,
	]);

	if (!open) return null;

	return (
		<Form {...form}>
			<FilterPanel activeChips={activeChips} onClearAll={clearAll}>
				<form className="grid grid-cols-1 items-start gap-3 md:grid-cols-3">
					<ProductSelectField open={open} />
					<StatusField />
					<RequestsRangeField />
				</form>
			</FilterPanel>
		</Form>
	);
};
