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
	type TransactionFormSchemaInCome,
	createPayload,
	transactionFormSchemaInCome,
} from './schema';

interface Props {
	readonly setActions: Dispatch<SetStateAction<TransactionsProps>>;
}

export function IncomeForm({ setActions }: Props) {
	const { t } = useTranslation();
	// User data for the currently logged-in user
	const { userData } = useUserStore();

	// Cash register data

	const { data: cashRegister, isLoading: cashRegisterLoading } =
		useCashRegisterControllerFindAll<Array<CashType>>(
			{
				branch_id: userData?.active_branch_id as string,
			},
			{
				query: {
					enabled: !!userData?.active_branch_id,
				},
			},
		);

	// API instance to handle the transaction creation request
	const form = useForm<TransactionFormSchemaInCome>({
		resolver: zodResolver(transactionFormSchemaInCome(t)),
		mode: 'onChange',
		defaultValues: {
			cash_register_id: cashRegister?.find((item) => item.is_main === true)?.id,
		},
	});

	const {
		handleSubmit,
		control,
		reset,
		formState: { errors, dirtyFields },
	} = form;

	const fields = useWatch({ control: control });

	const [transactionCategoryId] = useQueryState(
		'transactionCategoryId',
		parseAsString,
	);
	const createMutation = useTransactionControllerCreateTransaction();
	const { setPage, setRowsPerPage } = usePagination();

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

	const staffQueryParams = {
		branch_id: userData?.active_branch_id as string,
		org_id: userData?.active_org_id!,
		pageable: false,
	};

	// Staff data
	const {
		data: staff,
		isLoading: staffLoading,
		refetch: refetchStaffInfo,
	} = useOrgStaffControllerGetOrgStaff<Array<StaffType>>(staffQueryParams, {
		query: {
			queryKey: ['org-staff', staffQueryParams],
			enabled:
				fields?.transaction_type_id?.subject === TransactionSubjectEnum.STAFF,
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
				enabled: !!transactionCategoryId && !!userData?.active_branch_id,
			},
		},
	);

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
		if (!staff?.length || !staff) return [];

		return staff.map((el) => {
			return {
				label: `${el.first_name} ${el.last_name}`,
				value: el.id,
			};
		});
	}, [staff]);

	const transactionTypeOptions = useCreateSelectOptions(transactionTypes?.data, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	// Transactions income submit form
	const onSubmit = (data: TransactionFormSchemaInCome) => {
		const payload = createPayload(data, userData!, +transactionCategoryId!);

		createMutation.mutateAsync(
			{ data: payload! },
			{
				onSuccess: () => {
					toast.success(t('Tranzaksiya muvaffaqiyatli yaratildi'));
					setActions({
						isOpen: false,
						type: TransactionsTypeEnum.INCOME,
					});
					setRowsPerPage('10');
					setPage('0');
					queryClient.invalidateQueries({
						queryKey: ['transaction'],
					});
					queryClient.invalidateQueries({
						queryKey: ['cash-register'],
					});
					queryClient.invalidateQueries({
						queryKey: ['group-of-student'],
					});
				},
				onError: (error) => handleApiError(error),
			},
		);
	};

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
								<FormLabel isRequired htmlFor="cash-registers-income">
									{t('Xamyon')}
								</FormLabel>
								<FormControl>
									<ReactSelect
										{...field}
										inputId="cash-registers-income"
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
						render={({ field }) => {
							return (
								<FormItem className="w-full">
									<FormLabel isRequired htmlFor="transaction-types-income">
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
											inputId="transaction-types-income"
											createURL="/settings?current=transaction-types"
											refetchAfterRedirect={refetchTransactionTypes}
											isClearable={true}
											isSearchable={true}
											isLoading={transactionTypesLoading}
											options={transactionTypeOptions}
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
							);
						}}
					/>
					<FormNumberInput
						control={control}
						isRequired={true}
						name="amount"
						suffix="so’m"
						thousandSeparator=" "
						decimalScale={2}
						placeholder={t('Qiymatni kiriting')}
						label={t('Qiymat')}
					/>
					{fields?.transaction_type_id?.subject ===
						TransactionSubjectEnum.STUDENT && (
						<>
							<FormField
								name="student_id"
								control={control}
								render={({ field }) => (
									<FormItem className="w-full">
										<FormLabel isRequired htmlFor="students-income">
											{t("O'quvchi")}
										</FormLabel>
										<FormControl>
											<ReactSelect
												value={field.value!}
												onChange={field.onChange}
												isClearable={true}
												isSearchable={true}
												isLoading={studentLoading}
												options={studentOptions}
												placeholder={t("O'quvchini tanlang")}
												inputId="students-income"
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<p className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-muted-foreground dark:border-slate-800 dark:bg-slate-900">
								{t(
									"To'lov o'quvchining guruhlari bo'yicha avtomatik taqsimlanadi: eng eski qarzdor guruh birinchi to'ldiriladi.",
								)}
							</p>
						</>
					)}
					{fields?.transaction_type_id?.subject === TransactionSubjectEnum.STAFF && (
						<FormField
							name="staff_id"
							control={control}
							render={({ field }) => (
								<FormItem className="w-full">
									<FormLabel isRequired htmlFor="staffs-income">
										{t("O'qituvchi")}
									</FormLabel>
									<FormControl>
										<ReactSelect
											{...field}
											isClearable={true}
											inputId="staffs-income"
											isSearchable={true}
											isLoading={staffLoading}
											createURL="/staff/create"
											options={staffOptions}
											refetchAfterRedirect={refetchStaffInfo}
											value={field.value!}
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
								<FormLabel isRequired htmlFor="payment-methods-income">
									{t('Tulov turi')}
								</FormLabel>
								<FormControl>
									<ReactSelect
										isClearable={true}
										isSearchable={true}
										isLoading={paymentMethodsLoading}
										inputId="payment-methods-income"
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
					<FormField
						control={form.control}
						name="description"
						render={({ field }) => (
							<FormItem className="mb-2 w-full space-y-1">
								<FormLabel htmlFor="description-income">{t('Izoh')}</FormLabel>
								<Textarea
									{...field}
									id="description-income"
									placeholder={t(
										'Bu yerda tranzaksiya haqida izoh qoldirishingiz mumkin',
									)}
									className="resize-none text-sm"
								/>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
				<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
					<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
						<CredenzaClose asChild>
							<Button
								variant="outline"
								disabled={createMutation.isPending}
								full={true}
								type="reset"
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
