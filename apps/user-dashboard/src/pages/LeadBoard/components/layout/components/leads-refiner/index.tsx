import {
	Button,
	Form,
	FormControl,
	FormDatePickerComponent,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Input,
	PhoneInput,
	ReactSelect,
	Skeleton,
	type OptionType,
} from '@esm-front/shared-ui';
import { parseAsString, useQueryStates } from 'nuqs';
import { useTranslation } from 'react-i18next';
import LeadsRefinerDynamicFieldValues from './dynamic-field-values';
import type { LeadFilterSchemaType } from './schema';
import { useLeadFilterData } from './useLeadFilterData';
import { useLeadFilterForm } from './useLeadFilterForm';
import { useLeadFilterActions } from './useRefinerActions';

type Props = {
	readonly open: boolean;
	readonly setFilterOpen: (open: boolean) => void;
};

const FILTER_QUERY_PARAMS = [
	'full_name',
	'phone_number',
	'to_date',
	'from_date',
	'lead_section_id',
	'status',
	'manager_id',
	'lead_source_id',
	'course_id',
	'field_id',
	'dynamic_field_filters',
];

const FieldSkeleton = () => (
	<div className="space-y-2">
		<Skeleton className="h-4 w-20" />
		<Skeleton className="h-10 w-full" />
	</div>
);

const DynamicFieldsSkeleton = () => (
	<>
		<hr className="border-border" />
		<div className="grid gap-3 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 items-center">
			{Array.from({ length: 4 }).map((_, index) => (
				<FieldSkeleton key={index} />
			))}
		</div>
	</>
);

export default function LeadsRefiner({ open, setFilterOpen }: Props) {
	const { t } = useTranslation();
	const [, setFilterParams] = useQueryStates({
		full_name: parseAsString,
		phone_number: parseAsString,
		to_date: parseAsString,
		from_date: parseAsString,
		lead_section_id: parseAsString,
		status: parseAsString,
		manager_id: parseAsString,
		lead_source_id: parseAsString,
		course_id: parseAsString,
		name: parseAsString,
	});
	const { options, dynamicFields, isLoading, refetch } = useLeadFilterData(open);
	const { form, leadStatusOptions, prepareFilterData, resetForm, resetKey } =
		useLeadFilterForm(dynamicFields);

	const { executeFilter, clearQueryParams, isLoadingColumns } =
		useLeadFilterActions(FILTER_QUERY_PARAMS);

	const leadFilterHandler = async (data: LeadFilterSchemaType) => {
		const cleanedData = prepareFilterData(data);
		await executeFilter(cleanedData);
	};

	const clearFilter = () => {
		const resetValues = resetForm();
		clearQueryParams();
		leadFilterHandler(resetValues);
	};

	const renderSelectField = ({
		name,
		label,
		placeholder,
		options,
		isLoading,
		createURL,
		refetchAfterRedirect,
	}: {
		name: keyof LeadFilterSchemaType;
		label: string;
		placeholder: string;
		options: OptionType[];
		isLoading: boolean;
		createURL?: string;
		refetchAfterRedirect?: () => void;
	}) => (
		<FormField
			name={name}
			control={form.control}
			render={({ field }) => (
				<FormItem className="space-y-1">
					<FormLabel>{t(label)}</FormLabel>
					<FormControl>
						{isLoading ? (
							<FieldSkeleton />
						) : (
							<ReactSelect
								createURL={createURL}
								value={field.value as string}
								onChange={(currentState) => {
									if (!currentState) {
										setFilterParams({ [name]: null });
										field.onChange(undefined);
										return;
									}
									setFilterParams({ [name]: currentState as string });
									field.onChange(currentState);
								}}
								key={resetKey}
								isSearchable={true}
								refetchAfterRedirect={refetchAfterRedirect}
								isClearable
								isLoading={isLoading}
								options={options}
								placeholder={t(placeholder)}
								isDisabled={isLoadingColumns}
							/>
						)}
					</FormControl>
					<FormMessage />
				</FormItem>
			)}
		/>
	);

	const renderInputField = ({
		name,
		label,
		placeholder,
	}: {
		name: keyof LeadFilterSchemaType;
		label: string;
		placeholder: string;
	}) => (
		<FormField
			name={name}
			control={form.control}
			render={({ field }) => (
				<FormItem className="space-y-1">
					<FormLabel htmlFor={name}>{t(label)}</FormLabel>
					<FormControl>
						<Input
							{...field}
							id={name}
							placeholder={t(placeholder)}
							onChange={(e) => {
								field.onChange(e.target.value);
								setFilterParams({ [name]: e.target.value });
							}}
							disabled={isLoadingColumns}
							value={(field.value as string) || ''}
						/>
					</FormControl>
					<FormMessage />
				</FormItem>
			)}
		/>
	);

	return (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(leadFilterHandler)}
				className="flex w-full flex-col gap-4 rounded-xl border bg-veil p-4 dark:bg-background"
			>
				<div className="grid gap-3 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
					{renderInputField({
						name: 'name',
						label: "To'liq ismi",
						placeholder: 'Ismni kiriting',
					})}

					{renderSelectField({
						name: 'lead_source_id',
						label: 'Mijoz manbasi',
						placeholder: 'Mijoz manbasini tanlang',
						options: options.sources,
						isLoading: isLoading.sources,
						createURL: '/settings?current=lead-source',
						refetchAfterRedirect: refetch.leadSources,
					})}

					{renderSelectField({
						name: 'manager_id',
						label: 'Menejer',
						placeholder: 'Menejerni tanlang',
						options: options.staffs,
						isLoading: isLoading.staff,
						createURL: '/staff',
						refetchAfterRedirect: refetch.employees,
					})}

					{renderSelectField({
						name: 'lead_section_id',
						label: "Bo'lim",
						placeholder: "Bo'limni tanlang",
						options: options.sections,
						isLoading: isLoading.sections,
					})}
				</div>

				<div className="grid gap-3 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
					<FormDatePickerComponent
						name="from_date"
						onValueChange={(value) => {
							if (value) {
								setFilterParams({ from_date: value.toISOString() });
							} else {
								setFilterParams({ from_date: null });
							}
						}}
						placeholderText={t('Boshlanish sanasini tanlang')}
						label={t("Ro'yxatga olingan sana (dan)")}
					/>

					<FormDatePickerComponent
						name="to_date"
						onValueChange={(value) => {
							if (value) {
								setFilterParams({ to_date: value.toISOString() });
							} else {
								setFilterParams({ to_date: null });
							}
						}}
						placeholderText={t('Tugash sanasini tanlang')}
						label={t("Ro'yxatga olingan sana (gacha)")}
					/>

					<FormField
						control={form.control}
						name="phone_number"
						render={({ field }) => (
							<FormItem className="space-y-1">
								<FormLabel>{t('Tel')}</FormLabel>
								<FormControl>
									<PhoneInput
										{...field}
										onChange={field.onChange}
										disabled={isLoadingColumns}
										value={field.value}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					{renderSelectField({
						name: 'status',
						label: 'Holat',
						placeholder: 'Holatini tanlang',
						options: leadStatusOptions,
						isLoading: false,
					})}

					{renderSelectField({
						name: 'course_id',
						label: 'Kurs',
						placeholder: 'Kursni kiriting',
						options: options.courses,
						isLoading: isLoading.courses,
						createURL: '/learning-hub?current=courses',
						refetchAfterRedirect: refetch.courses,
					})}
				</div>

				{isLoading.dynamicFields ? (
					<DynamicFieldsSkeleton />
				) : dynamicFields && dynamicFields.length > 0 ? (
					<>
						<hr className="border-border" />
						<div
							key={resetKey}
							className="grid gap-3 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 items-center"
						>
							<LeadsRefinerDynamicFieldValues
								dynamicFieldDefinitions={dynamicFields}
							/>
						</div>
					</>
				) : null}

				<div className="flex justify-end gap-3 pt-2">
					<Button
						type="button"
						variant="secondary"
						onClick={() => setFilterOpen(false)}
						disabled={isLoadingColumns}
					>
						{t('Yopish')}
					</Button>
					<Button
						type="reset"
						variant="outline"
						onClick={clearFilter}
						disabled={isLoadingColumns}
					>
						{t('Filtrni tozalash')}
					</Button>
					<Button type="submit" loading={isLoadingColumns}>
						{t("Natijani ko'rsatish")}
					</Button>
				</div>
			</form>
		</Form>
	);
}
