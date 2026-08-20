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
	type OptionType,
	ReactSelect,
	Textarea,
} from '@esm-front/shared-ui';

import {
	useCheckTouchedFields,
	useCreateSelectOptions,
	usePagination,
} from '@esm-front/shared/hooks';
import {
	handleApiError,
	useCashRegisterControllerFindAll,
	usePaymentMethodControllerFindAll,
	useTransactionControllerCreateTransaction,
	useTransactionTypesControllerGetTransactionTypes,
} from '@esm-front/shared';
import type { APIResponse } from '@esm-front/shared/types';
import { TransactionsTypeEnum } from '@esm-front/shared/enum';
import type {
	CashType,
	PaymentMethodType,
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
	createTransferformPayload,
	transformSchema,
	type TransformSchemaType,
} from './schema';
interface TransferFormProps {
	setActions: Dispatch<SetStateAction<TransactionsProps>>;
}

export const TransferForm = ({ setActions }: TransferFormProps) => {
	const { t } = useTranslation();

	const { userData } = useUserStore();
	const [transactionCategoryId] = useQueryState(
		'transactionCategoryId',
		parseAsString,
	);

	const createMutation = useTransactionControllerCreateTransaction();

	const { setPage, setRowsPerPage } = usePagination();

	function onSubmit(data: TransformSchemaType) {
		const payload = createTransferformPayload({
			data,
			userData: userData!,
			transactionCategoryId: transactionCategoryId!,
		});

		createMutation.mutateAsync({ data: payload }!, {
			onSuccess: () => {
				toast.success(t('Tranzaksiya muvaffaqiyatli yaratildi'));
				queryClient.invalidateQueries({
					queryKey: ['cash-register'],
				});
				queryClient.invalidateQueries({
					queryKey: ['transaction'],
				});
				reset({}, { keepDirty: true });
				setActions({
					isOpen: false,
					type: TransactionsTypeEnum.PENALTY,
				});
				setRowsPerPage('10');
				setPage('0');
			},
			onError: (error) => handleApiError(error),
		});
	}

	const { data: cash_register, isLoading: cashRegisterLoading } =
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

	const form = useForm<TransformSchemaType>({
		resolver: zodResolver(transformSchema(t)),
		mode: 'onChange',
	});

	const {
		handleSubmit,
		control,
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

	const cash_register_field = fields.cash_register_id;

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

	// Transaction types — `pageable: false` returns the full list for the select.
	const {
		data: transactionTypes,
		isLoading: transactionTypesLoading,
		refetch: refetchTransactionTypes,
	} = useTransactionTypesControllerGetTransactionTypes<
		APIResponse<TransactionsTypes>
	>({
		branch_id: userData?.active_branch_id as string,
		transaction_category_id: Number(transactionCategoryId), //  This field is only required to retrieve information for selected transaction categories, such as income or exness.
		pageable: false,
	});

	const toRegisterOptions = useMemo(() => {
		if (!cash_register || cash_register?.length === 0) return [];
		return cash_register?.map((item) => ({
			label: item?.name,
			value: item.id,
			isDisabled: item?.id === cash_register_field,
		}));
	}, [cash_register, cash_register_field]);

	// Payment methods options
	const paymentMethodsOptions = useCreateSelectOptions(paymentMethods, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	const cashRegisterOptions = useMemo(() => {
		if (!cash_register || cash_register?.length === 0) return [];
		return cash_register?.map((item) => ({
			label: item?.name,
			value: item.id,
			isDisabled: item?.balance === 0,
		}));
	}, [cash_register]);

	// Transaction type options
	const transactionTypeOptions = useCreateSelectOptions(transactionTypes?.data, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	return (
		<Form {...form}>
			<form
				onSubmit={handleSubmit(onSubmit)}
				className="flex h-full flex-col justify-around overflow-y-auto"
			>
				<div className="flex h-full flex-col gap-y-2 px-4">
					{/* Main Wallet */}
					<FormField
						name="cash_register_id"
						control={control}
						render={({ field }) => (
							<FormItem className="w-full">
								<FormLabel isRequired htmlFor="cash-registers-transfer">
									{t("Mablag' kiruvchi kassa")}
								</FormLabel>
								<FormControl>
									<ReactSelect
										{...field}
										isClearable={true}
										isLoading={cashRegisterLoading}
										isSearchable={true}
										options={cashRegisterOptions}
										isOptionDisabled={(option: unknown) => {
											const castedOption = option as OptionType;
											return castedOption.isDisabled as boolean;
										}}
										inputId="cash-registers-transfer"
										placeholder={t("Mablag' kiruvchi kassani tanlang")}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						name="to_register_id"
						control={control}
						render={({ field }) => (
							<FormItem>
								<FormLabel isRequired htmlFor="to-register-id">
									{t("Mablag' chiquvchi kassa")}
								</FormLabel>
								<FormControl>
									<ReactSelect
										{...field}
										inputId="to-register-id"
										isDisabled={!cash_register_field}
										isLoading={cashRegisterLoading}
										isOptionDisabled={(option: unknown) => {
											const castedOption = option as OptionType;
											return castedOption.isDisabled as boolean;
										}}
										options={toRegisterOptions}
										placeholder={t("Mablag' chiquvchi kassani tanlang")}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					{/* Qiymat */}
					<FormNumberInput
						name="amount"
						control={control}
						label={t('Qiymat')}
						suffix="so'm"
						thousandSeparator=" "
						decimalScale={2}
						isRequired={true}
						placeholder={t('Qiymatni kiriting')}
					/>
					<FormField
						name="transaction_type_id"
						control={control}
						render={({ field }) => (
							<FormItem className="w-full">
								<FormLabel isRequired htmlFor="transaction-types-transfer">
									{t('Tranzaksiya turi')}
								</FormLabel>
								<FormControl>
									<ReactSelect
										inputId="transaction-types-transfer"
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
										isClearable={true}
										isSearchable={true}
										createURL="/settings?current=transaction-types"
										refetchAfterRedirect={refetchTransactionTypes}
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
						)}
					/>
					<FormField
						name="payment_method"
						control={control}
						render={({ field }) => (
							<FormItem>
								<FormLabel isRequired htmlFor="payment-method-transfer">
									{t('Tulov turi')}
								</FormLabel>
								<FormControl>
									<ReactSelect
										inputId="payment-method-transfer"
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
					{/* Description */}
					<FormField
						render={({ field }) => (
							<FormItem className="mb-4 space-y-1">
								<FormLabel htmlFor="description-transfer">{t('Izoh')}</FormLabel>
								<FormControl>
									<Textarea
										id="description-transfer"
										{...field}
										placeholder={t('Izoh kiriting')}
									/>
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
};
