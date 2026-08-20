import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { TagType, useTagsControllerGetTags } from '@esm-front/shared';
import {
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
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import type { FilterStudentFormType } from '../students-header';

export function StudentFilter() {
	const { control } = useFormContext<FilterStudentFormType>();
	const { t } = useTranslation();
	const [, setTagsId] = useQueryState('tags_id', parseAsString);
	const [, setFinancialStatus] = useQueryState('financial_status', parseAsString);
	const [, setStatus] = useQueryState('status', parseAsString);

	const params = useParams<{ branchId: string }>();

	const { data: tags, isLoading } = useTagsControllerGetTags<Array<TTags>>(
		{
			branch_id: params?.branchId!,
			type: TagType.STUDENT,
		},
		{
			query: {
				enabled: !!params?.branchId,
			},
		},
	);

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
			label: t('Sinov darsdan keyin qolgan'),
			value: GroupOfStudentEnum.LEFT_AFTER_TRIAL,
		},
		{
			label: t('Faol kursdan keyin qolgan'),
			value: GroupOfStudentEnum.LEFT_ACTIVE_COURSE,
		},
		{
			label: t('Muzlatilgan'),
			value: GroupOfStudentEnum.FREEZED,
		},
	];

	return (
		<div className="grid grid-cols-1 gap-4 rounded-md border p-2 md:grid-cols-3">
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
										setTagsId(value as string || null);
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
										setFinancialStatus(value as string || null);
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
										setStatus(value as string || null);
										field.onChange(value);
									}}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					);
				}}
			/>
		</div>
	);
}
