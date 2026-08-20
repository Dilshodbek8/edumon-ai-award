import { useCourseControllerGetResource } from '@esm-front/shared';
import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Input,
	PhoneInput,
	ReactSelect,
	Textarea,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { TCourse } from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { parseAsString, useQueryState } from 'nuqs';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { FormElementInstance } from '../../../Builder/_components/FormElements';
import type { FormStaticFieldsType } from '../../schema';
import { FieldCard } from '../FormSubmit/field-card';

interface NumberedProps {
	questionNumber?: number;
}

export function StaticNameField({ questionNumber }: NumberedProps) {
	const { t } = useTranslation();
	const { control } = useFormContext<FormStaticFieldsType>();

	return (
		<FormField
			control={control}
			name="name"
			render={({ field }) => (
				<FieldCard number={questionNumber}>
					<FormItem className="space-y-1.5 sm:space-y-2">
						<FormLabel isRequired className="text-[14px] font-medium sm:text-[15px]">
							{t('Ismi')}
						</FormLabel>
						<FormControl>
							<Input
								{...field}
								isRequired={true}
								placeholder={t('Ismingizni kiriting')}
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				</FieldCard>
			)}
		/>
	);
}

export function StaticSurnameField({ questionNumber }: NumberedProps) {
	const { t } = useTranslation();
	const { control } = useFormContext<FormStaticFieldsType>();

	return (
		<FormField
			control={control}
			name="surname"
			render={({ field }) => (
				<FieldCard number={questionNumber}>
					<FormItem className="space-y-1.5 sm:space-y-2">
						<FormLabel isRequired className="text-[14px] font-medium sm:text-[15px]">
							{t('Familiya')}
						</FormLabel>
						<FormControl>
							<Input
								{...field}
								isRequired={true}
								placeholder={t('Familiyangizni kiriting')}
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				</FieldCard>
			)}
		/>
	);
}

export function StaticPhoneField({ questionNumber }: NumberedProps) {
	const { t } = useTranslation();
	const { control } = useFormContext<FormStaticFieldsType>();

	return (
		<FormField
			name="phone_number"
			control={control}
			render={({ field }) => (
				<FieldCard number={questionNumber}>
					<FormItem className="space-y-1.5 sm:space-y-2">
						<FormLabel isRequired className="text-[14px] font-medium sm:text-[15px]">
							{t('Tel')}
						</FormLabel>
						<FormControl>
							<PhoneInput {...field} />
						</FormControl>
						<FormMessage />
					</FormItem>
				</FieldCard>
			)}
		/>
	);
}

interface StaticCourseFieldProps extends NumberedProps {
	properties: FormElementInstance;
}

export function StaticCourseField({
	properties,
	questionNumber,
}: StaticCourseFieldProps) {
	const [activeBranchId] = useQueryState('activeBranchId', parseAsString);
	const { t } = useTranslation();
	const { control } = useFormContext<FormStaticFieldsType>();

	const { data, isLoading } = useCourseControllerGetResource<
		APIResponse<TCourse>
	>(
		{
			branch_id: activeBranchId ?? undefined,
			page: PAGE_START,
			take: TAKE_DATA_LIMIT,
		},
		{ query: { enabled: !!activeBranchId } },
	);

	const options = useCreateSelectOptions(data?.data, {
		labelKey: 'name',
		valueKey: 'id',
	});

	return (
		<FormField
			control={control}
			name="course_field_values"
			render={({ field }) => (
				<FieldCard number={questionNumber}>
					<FormItem className="space-y-1.5 sm:space-y-2">
						<FormLabel className="text-[14px] font-medium sm:text-[15px]">
							{properties?.extraAttributes?.label || t('Kursni tanlang')}
						</FormLabel>
						<FormControl>
							<ReactSelect
								value={field.value}
								onChange={(value) => {
									field.onChange(value);
								}}
								options={options}
								isLoading={isLoading}
								isMulti={properties?.extraAttributes?.switch}
								placeholder={
									properties?.extraAttributes?.placeholder || t('Kursni tanlang')
								}
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				</FieldCard>
			)}
		/>
	);
}

interface StaticCommentFieldProps extends NumberedProps {
	properties: FormElementInstance;
}

export function StaticCommentField({
	properties,
	questionNumber,
}: StaticCommentFieldProps) {
	const { t } = useTranslation();
	const { control } = useFormContext<FormStaticFieldsType>();

	return (
		<FormField
			control={control}
			name="comment"
			render={({ field }) => (
				<FieldCard number={questionNumber}>
					<FormItem className="space-y-1.5 sm:space-y-2">
						<FormLabel className="text-[14px] font-medium sm:text-[15px]">
							{t('Izoh')}
						</FormLabel>
						<FormControl>
							<Textarea
								{...field}
								rows={properties?.extraAttributes?.rows}
								placeholder={
									properties?.extraAttributes?.placeHolder ||
									t('Commentingizni kiriting')
								}
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				</FieldCard>
			)}
		/>
	);
}
