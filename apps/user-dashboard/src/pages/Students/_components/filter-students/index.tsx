import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	DynamicFieldDefinitionControllerFindAllTargetEntity,
	TagType,
	useDynamicFieldDefinitionControllerFindAll,
	useTagsControllerGetTags,
} from '@esm-front/shared';
import {
	type FilterChip,
	FilterPanel,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import {
	FinancialStatusEnum,
	GroupOfStudentEnum,
} from '@esm-front/shared/enum';
import type { TTags } from '@esm-front/shared/types';
import { useCallback, useEffect, useMemo } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import useUserStore from '../../../../store/useUserDataStore';
import type { DynamicFieldDefinitionControllerFindOneDtoType } from '../../../../components/dynamic-definition-fields/dynamic-defination-field-form';
import { DossierFilters } from '../dossier';
import type { FilterStudentFormType } from '../students-header';
import { useStudentDynamicFiltersStore } from './use-student-dynamic-filters';

export function StudentFilter() {
	const { t } = useTranslation();
	const { control, setValue, getValues } =
		useFormContext<FilterStudentFormType>();
	const { userData } = useUserStore();
	const [tagsId, setTagsId] = useQueryState('tags_id', parseAsString);
	const [financialStatus, setFinancialStatus] = useQueryState(
		'financial_status',
		parseAsString,
	);
	const [statusValue, setStatusValue] = useQueryState('status', parseAsString);

	const setDynamicFilters = useStudentDynamicFiltersStore((s) => s.setFilters);
	const clearDynamicFilters = useStudentDynamicFiltersStore((s) => s.clear);

	const { data: tags, isLoading } = useTagsControllerGetTags<Array<TTags>>({
		branch_id: userData?.active_branch_id as string,
		type: TagType.STUDENT,
	});

	const { data: dynamicFieldDefinitions } =
		useDynamicFieldDefinitionControllerFindAll<
			Array<DynamicFieldDefinitionControllerFindOneDtoType>
		>(
			{
				branch_id: userData?.active_branch_id as string,
				target_entity: DynamicFieldDefinitionControllerFindAllTargetEntity.STUDENT,
			},
			{
				query: {
					enabled: !!userData?.active_branch_id,
					queryKey: [
						'dynamic-field-definition',
						{
							branch_id: userData?.active_branch_id,
							target_entity:
								DynamicFieldDefinitionControllerFindAllTargetEntity.STUDENT,
						},
					],
				},
			},
		);

	const dynamicFilters = useWatch({ control, name: 'dynamic_field_filters' });

	// Seed `dynamic_field_filters` so each row carries its `field_id` — but
	// only when the existing form shape doesn't already match the definitions.
	// Prevents a React-Query refetch of definitions from wiping user-typed
	// filter values.
	useEffect(() => {
		if (!dynamicFieldDefinitions?.length) return;
		const existing = getValues('dynamic_field_filters') ?? [];
		const alreadySeeded =
			existing.length === dynamicFieldDefinitions.length &&
			existing.every((row, i) => row?.field_id === dynamicFieldDefinitions[i].id);
		if (alreadySeeded) return;
		setValue(
			'dynamic_field_filters',
			dynamicFieldDefinitions.map((def, i) => ({
				...(existing[i] ?? {}),
				field_id: def.id,
			})),
		);
	}, [dynamicFieldDefinitions, setValue, getValues]);

	useEffect(() => {
		if (!dynamicFilters) return;
		const applied = dynamicFilters
			.filter(
				(f) =>
					f?.field_id &&
					(f.string_value ||
						f.number_value !== undefined ||
						f.boolean_value !== undefined ||
						f.date_from ||
						f.date_to ||
						(f.options && f.options.length > 0)),
			)
			.map((f) => ({ ...f, field_id: f.field_id as string }));
		setDynamicFilters(applied);
	}, [dynamicFilters, setDynamicFilters]);

	const tagOptions = useCreateSelectOptions(tags, {
		labelKey: 'tagName',
		valueKey: 'id',
	});

	const financicalStatusOptions = [
		{
			label: t('Chegirmasi bor talabalar'),
			value: FinancialStatusEnum.WITH_DISCOUNT,
		},
		{
			label: t('Qarzdorlar'),
			value: FinancialStatusEnum.WITH_DEBT,
		},
		{
			label: t('Qarzi yoqlar'),
			value: FinancialStatusEnum.NO_DEBT,
		},
	];

	const statusOptions = [
		{
			label: t('Faol'),
			value: GroupOfStudentEnum.ACTIVE,
		},
		{
			label: t('Faol emas'),
			value: GroupOfStudentEnum.NOT_ACTIVE,
		},
		{
			label: t('Sinov darsida'),
			value: GroupOfStudentEnum.IN_TRIAL_LESSON,
		},
		{
			label: t('Sinov darsidan keyin ketgan'),
			value: GroupOfStudentEnum.LEFT_AFTER_TRIAL,
		},
		{
			label: t('Faol guruhni tark etgan'),
			value: GroupOfStudentEnum.LEFT_ACTIVE_COURSE,
		},
		{
			label: t('Muzlatilgan'),
			value: GroupOfStudentEnum.FREEZED,
		},
		{
			label: t('Guruhsiz'),
			value: GroupOfStudentEnum.WITHOUT_GROUP,
		},
	];

	// Active filter chips — one pill per active URL param, click × to clear it
	const activeChips = useMemo<FilterChip[]>(() => {
		const chips: FilterChip[] = [];
		if (tagsId) {
			chips.push({
				key: 'tags_id',
				label: t('Teglar'),
				onRemove: () => {
					setTagsId(null);
					setValue('tags_id', undefined);
				},
			});
		}
		if (financialStatus) {
			chips.push({
				key: 'financial_status',
				label: t("Moliyaviy holati bo'yicha"),
				onRemove: () => {
					setFinancialStatus(null);
					setValue('financial_status', undefined);
				},
			});
		}
		if (statusValue) {
			chips.push({
				key: 'status',
				label: t('Holati'),
				onRemove: () => {
					setStatusValue(null);
					setValue('status', undefined);
				},
			});
		}
		return chips;
	}, [
		tagsId,
		financialStatus,
		statusValue,
		t,
		setTagsId,
		setFinancialStatus,
		setStatusValue,
		setValue,
	]);

	const clearAll = useCallback(() => {
		setTagsId(null);
		setFinancialStatus(null);
		setStatusValue(null);
		setValue('tags_id', undefined);
		setValue('financial_status', undefined);
		setValue('status', undefined);
		setValue(
			'dynamic_field_filters',
			(dynamicFieldDefinitions ?? []).map((def) => ({ field_id: def.id })),
		);
		clearDynamicFilters();
	}, [
		setTagsId,
		setFinancialStatus,
		setStatusValue,
		setValue,
		dynamicFieldDefinitions,
		clearDynamicFilters,
	]);

	return (
		<FilterPanel activeChips={activeChips} onClearAll={clearAll}>
			<form className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
				<FormField
					control={control}
					name="tags_id"
					render={({ field }) => {
						return (
							<FormItem className="w-full">
								<FormLabel>{t('Teglar')}</FormLabel>
								<FormControl>
									<ReactSelect
										value={field.value}
										options={tagOptions}
										isLoading={isLoading}
										isClearable={true}
										placeholder={t("Teglar bo'yicha")}
										onChange={(value) => {
											setTagsId((value as string) || null);
											field.onChange(value);
										}}
										createURL="/settings?current=tags"
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						);
					}}
				/>

				<FormField
					control={control}
					name="financial_status"
					render={({ field }) => {
						return (
							<FormItem className="w-full">
								<FormLabel>{t("Moliyaviy holati bo'yicha")}</FormLabel>
								<FormControl>
									<ReactSelect
										value={field.value}
										options={financicalStatusOptions}
										isLoading={isLoading}
										isClearable={true}
										placeholder={t("Moliyaviy holati bo'yicha")}
										onChange={(value) => {
											setFinancialStatus((value as string) || null);
											field.onChange(value);
										}}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						);
					}}
				/>

				<FormField
					control={control}
					name="status"
					render={({ field }) => {
						return (
							<FormItem className="w-full">
								<FormLabel>{t('Holati')}</FormLabel>
								<FormControl>
									<ReactSelect
										value={field.value}
										options={statusOptions}
										isLoading={isLoading}
										isClearable={true}
										placeholder={t("holati bo'yicha")}
										onChange={(value) => {
											setStatusValue((value as string) || null);
											field.onChange(value);
										}}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						);
					}}
				/>

				{dynamicFieldDefinitions && dynamicFieldDefinitions.length > 0 ? (
					<DossierFilters definitions={dynamicFieldDefinitions} />
				) : null}
			</form>
		</FilterPanel>
	);
}
