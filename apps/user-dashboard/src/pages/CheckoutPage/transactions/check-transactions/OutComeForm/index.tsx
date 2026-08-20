import {
	useCheckTouchedFields,
	useCreateSelectOptions,
	usePagination,
} from '@esm-front/shared/hooks';
import {
	handleApiError,
	useCashRegisterControllerFindAll,
	useOrgStaffControllerGetOrgStaff,
	usePaymentMethodControllerFindAll,
	useStudentAndGroupControllerGetStudentGroups,
	useStudentUserControllerGetStudents,
	useTransactionControllerCreateTransaction,
	useTransactionTypesControllerGetTransactionTypes,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FormNumberInput,
	ReactSelect,
	Textarea,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import {
	TransactionSubjectEnum,
	TransactionsTypeEnum,
} from '@esm-front/shared/enum';
import type {
	CashType,
	PaymentMethodType,
	StaffType,
	StudentOfGroup,
	StudentType,
	TransactionsTypes,
} from '@esm-front/shared/types';
import { hasTruthyValues } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { type Dispatch, type SetStateAction, useEffect, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import type { TransactionsProps } from '../..';
import { queryClient } from '../../../../../main';
import useUserStore from '../../../../../store/useUserDataStore';
import {
	type FormSchemaType,
	createOutcomePayload,
	outComeSchema,
} from './schema';

interface Props {
	readonly setActions: Dispatch<SetStateAction<TransactionsProps>>;
}

export function OutComeForm({ setActions }: Props) {
	const { t } = useTranslation();

	const [transactionCategoryId] = useQueryState(
		'transactionCategoryId',
		parseAsString,
	);

	// User data for the currently logged-in user
	const { userData } = useUserStore();
	const createMutation = useTransactionControllerCreateTransaction();

	const { setPage, setRowsPerPage } = usePagination();

	function onSubmit(data: FormSchemaType) {
		const payload = createOutcomePayload(
			data,
			userData!,
			+transactionCategoryId!,
		);

		createMutation.mutateAsync(
			{ data: payload! },
			{
				onSuccess: () => {
					toast.success(t('Tranzaksiya muvaffaqiyatli yaratildi'));
					queryClient.invalidateQueries({
						queryKey: ['transaction'],
					});
					queryClient.invalidateQueries({
						queryKey: ['cash-register'],
					});
					queryClient.invalidateQueries({
						queryKey: ['group-of-student'],
					});
					reset({}, { keepDirty: true });
					setActions({
						isOpen: false,
						type: TransactionsTypeEnum.OUTCOME,
					});
					setRowsPerPage('10');
					setPage('0');
				},
				onError: (error) => handleApiError(error),
			},
		);
	}

	// Cash register data
	const { data: cashRegister, isLoading: cashRegisterLoading } =
		useCashRegisterControllerFindAll<Array<CashType>>(
			{
				branch_id: userData?.active_branch_id as string,
			},
			{
				query: {
					enabled: !!userData?.active_branch_id,
					queryKey: ['cash-register', { branch_id: userData?.active_branch_id }],
				},
			},
		);

	const form = useForm<FormSchemaType>({
		resolver: zodResolver(outComeSchema(t)),
		mode: 'onChange',
		defaultValues: {
			cash_register_id: cashRegister?.find((item) => item.is_main === true)?.id,
		},
	});

	const {
		control,
		handleSubmit,
		reset,
		formState: { errors, dirtyFields },
	} = form;

	const fields = useWatch({ control: control });

	const { setHookFormReset, setIsTouched } = useCheckTouchedFields();

	useEffect(() => {
		if (hasTruthyValues(dirtyFields)) {
			setIsTouched(true);
			setHookFormReset(reset);
		} else {
			setIsTouched(false);
			setHookFormReset(reset);
		}
	}, [dirtyFields]);

	const { data: studentStudyGroups, isLoading: groupOfStudentLoading } =
		useStudentAndGroupControllerGetStudentGroups<Array<StudentOfGroup>>(
			{
				branch_id: userData?.active_branch_id as string,
				is_populated: false,
				student_id: fields?.student_id!,
			},
			{
				query: {
					enabled: !!userData?.active_branch_id && !!fields?.student_id,
					queryKey: [
						'group-of-student',
						{
							branch_id: userData?.active_branch_id as string,
							is_populated: false,
							student_id: fields?.student_id!,
						},
					],
				},
			},
		);

	// Students data — `pageable: false` returns the full list for the select.
	const { data: students, isLoading: studentLoading } =
		useStudentUserControllerGetStudents<APIResponse<StudentType>>(
			{
				branch_id: userData?.active_branch_id as string,
				pageable: false,
			},
			{
				query: {
					enabled:
						fields?.transaction_type_id?.subject === TransactionSubjectEnum.STUDENT,
				},
			},
		);

	// Payment methods data
	const { data: paymentMethods, isLoading: paymentMethodsLoading } =
		usePaymentMethodControllerFindAll<Array<PaymentMethodType>>(
			{
				branch_id: userData?.active_branch_id as string,
				creator_type: 'CLIENT',
			},
			{
				query: {
					enabled: !!userData?.active_branch_id,
				},
			},
		);

	// Staff data
	const staffQueryParams = {
		branch_id: userData?.active_branch_id as string,
		org_id: userData?.active_org_id!,
		pageable: false,
	};

	const {
		data: staff,
		isLoading: staffLoading,
		refetch,
	} = useOrgStaffControllerGetOrgStaff<Array<StaffType>>(staffQueryParams, {
		query: {
			enabled:
				fields?.transaction_type_id?.subject === TransactionSubjectEnum.STAFF,
			queryKey: ['org-staff', staffQueryParams],
		},
	});

	// Transaction types data — `pageable: false` returns the full list for the select.
	const {
		data: transactionTypes,
		isLoading: transactionTypesLoading,
		refetch: refetchTransactionTypes,
	} = useTransactionTypesControllerGetTransactionTypes<
		APIResponse<TransactionsTypes>
	>(
		{
			branch_id: userData?.active_branch_id as string,
			transaction_category_id: +transactionCategoryId!,
			pageable: false,
		},
		{
			query: {
				enabled: !!userData?.active_branch_id && !!transactionCategoryId,
			},
		},
	);

	// Group of student options
	// Soft warning when refunding a group while the student is still indebted on others.
	const indebtedElsewhere = useMemo(() => {
		if (!fields?.group_id) return [];
		return (studentStudyGroups ?? []).filter(
			(g) => g.id !== fields.group_id && (g.student_info?.balance ?? 0) < 0,
		);
	}, [studentStudyGroups, fields?.group_id]);

	const studentGroups = useCreateSelectOptions(studentStudyGroups, {
		labelKey: 'name',
		valueKey: 'id',
	});

	// Active cash register default values
	const activeWallets = cashRegister?.filter((element) => {
		if (element.is_main === true) {
			return [
				{
					label: element.name,
					value: element.id,
				},
			];
		}
		return null;
	});

	// Active cash register default values
	const defaultValues = useCreateSelectOptions(activeWallets, {
		labelKey: 'name',
		valueKey: 'id',
	});

	// Cash register options
	const cash_register_options = useCreateSelectOptions(cashRegister, {
		labelKey: 'name',
		valueKey: 'id',
	});

	// Payment methods options
	const paymentMethodsOptions = useCreateSelectOptions(paymentMethods, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	// Student options
	const studentOptions = useMemo(() => {
		if (!students || students?.data?.length === 0) return [];
		return students?.data?.map((item) => ({
			label: `${item?.first_name} ${item?.last_name}`,
			value: item?.id,
		}));
	}, [students]);

	// Staff options
	const staffOptions = useMemo(() => {
		if (!staff || staff?.length === 0) return [];
		return staff?.map((item) => ({
			label: `${item?.first_name} ${item?.last_name}`,
			value: item?.id,
		}));
	}, [staff]);

	// Transaction type options
	const transactionTypeOptions = useCreateSelectOptions(transactionTypes?.data, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});
	return (
		<Form {...form}>
			<form
				className="h-full overflow-y-auto flex-col justify-around"
				onSubmit={handleSubmit(onSubmit)}
			>
				<div className="flex h-full flex-col gap-3 px-4">
					<FormField
						name="cash_register_id"
						control={control}
						render={({ field }) => (
							<FormItem className="w-full">
								<FormLabel isRequired>{t('Xamyon')}</FormLabel>
								<FormControl>
									<ReactSelect
										{...field}
										isClearable={true}
										isLoading={cashRegisterLoading}
										isSearchable={true}
										options={cash_register_options}
										defaultValues={defaultValues || []}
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
							<FormItem className="w-full">
								<FormLabel htmlFor="transaction-type-outcome" isRequired>
									{t('Tranzaksiya turi')}
								</FormLabel>
								<FormControl>
									<ReactSelect
										onChange={(value) => {
											if (!value) {
												field.onChange({});
											}
											const element = transactionTypes?.data?.find(
												(element) => element.id === Number(value),
											);
											field.onChange({
												id: String(element?.id),
												subject: element?.transaction_subject,
											});
										}}
										inputId="transaction-type-outcome"
										createURL="/settings?current=transaction-types"
										isClearable={true}
										isSearchable={true}
										isLoading={transactionTypesLoading}
										options={transactionTypeOptions}
										refetchAfterRedirect={refetchTransactionTypes}
										placeholder={t('Tranzaksiya turi tanlang')}
										value={String(field.value)}
									/>
								</FormControl>
								{errors.transaction_type_id?.subject ? (
									<span className="text-red-500 text-sm">
										{errors.transaction_type_id?.subject?.message}
									</span>
								) : (
									<FormMessage />
								)}
							</FormItem>
						)}
					/>
					{fields?.transaction_type_id?.subject ===
						TransactionSubjectEnum.STUDENT && (
						<>
							<FormField
								name="student_id"
								control={control}
								render={({ field }) => (
									<FormItem>
										<FormLabel isRequired>{t("O'quvchi")}</FormLabel>
										<FormControl>
											<ReactSelect
												value={field.value!}
												onChange={(value) => {
													field.onChange(value);
												}}
												isClearable={true}
												isSearchable={true}
												isLoading={studentLoading}
												options={studentOptions}
												placeholder={t("O'quvchini tanlang")}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								name="group_id"
								control={control}
								render={({ field }) => (
									<FormItem>
										<FormLabel isRequired>{t('Guruh')}</FormLabel>
										<FormControl>
											<ReactSelect
												value={field.value!}
												onChange={(value) => {
													field.onChange(value);
												}}
												isClearable={true}
												isSearchable={true}
												isLoading={groupOfStudentLoading}
												options={studentGroups}
												isDisabled={!fields?.student_id || !studentStudyGroups}
												placeholder={t('Guruhni tanlang')}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							{indebtedElsewhere.length > 0 && (
								<div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
									<p className="font-medium">
										{t("Diqqat: o'quvchining boshqa guruhlarda qarzi bor")}
									</p>
									<ul className="mt-1 list-disc pl-5">
										{indebtedElsewhere.map((g) => (
											<li key={g.id}>
												{g.name}: {Math.abs(g.student_info?.balance ?? 0).toLocaleString()}{' '}
												so&rsquo;m
											</li>
										))}
									</ul>
									<p className="mt-1">
										{t('Tanlangan guruhdan pulni qaytarishni davom ettirasizmi?')}
									</p>
								</div>
							)}
						</>
					)}
					{fields?.transaction_type_id?.subject === TransactionSubjectEnum.STAFF && (
						<FormField
							name="staff_id"
							control={control}
							render={({ field }) => (
								<FormItem>
									<FormLabel isRequired>{t("O'qituvchi")}</FormLabel>
									<FormControl>
										<ReactSelect
											{...field}
											isClearable={true}
											isSearchable={true}
											refetchAfterRedirect={refetch}
											createURL="/staff/create"
											isLoading={staffLoading}
											options={staffOptions}
											value={field.value as string}
											placeholder={t("O'qituvchi tanlang")}
										/>
									</FormControl>
								</FormItem>
							)}
						/>
					)}
					<FormField
						name="payment_method"
						control={control}
						render={({ field }) => (
							<FormItem>
								<FormLabel isRequired>{t('Tulov turi')}</FormLabel>
								<FormControl>
									<ReactSelect
										isClearable={true}
										isSearchable={true}
										isLoading={paymentMethodsLoading}
										options={paymentMethodsOptions}
										value={String(field.value)}
										menuPlacement="top"
										onChange={(value) => field.onChange(String(value))}
										placeholder={t('Tulov turini tanlang')}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormNumberInput
						name="amount"
						control={control}
						label={t('Qiymat')}
						suffix="so'm"
						thousandSeparator=" "
						decimalScale={2}
						placeholder={t('Qiymatni kiriting')}
						isRequired={true}
					/>
					<FormField
						render={({ field }) => (
							<FormItem className="mb-2 space-y-1">
								<FormLabel>{t('Izoh')}</FormLabel>
								<FormControl>
									<Textarea {...field} placeholder={t('Izoh kiriting')} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
						name="description"
						control={control}
					/>
				</div>
				<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
					<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
						<CredenzaClose asChild>
							<Button
								variant="outline"
								type="reset"
								disabled={createMutation.isPending}
								className="w-full shadow-none hover:bg-background"
							>
								{t('Bekor qilish')}
							</Button>
						</CredenzaClose>
						<Button
							className="w-full"
							loading={createMutation.isPending}
							type="submit"
						>
							{t('Saqlash')}
						</Button>
					</div>
				</CredenzaFooter>
			</form>
		</Form>
	);
}
