import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	handleApiError,
	useCashRegisterControllerFindAll,
	usePaymentMethodControllerFindAll,
	useTransactionTypesControllerGetTransactionTypes,
} from '@esm-front/shared';
import { customFetcherEsm } from '@esm-front/shared/utils';
import { TransactionsTypeEnum } from '@esm-front/shared/enum';
import {
	Button,
	Credenza,
	CredenzaClose,
	CredenzaContent,
	CredenzaFooter,
	CredenzaHeader,
	CredenzaTitle,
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
import { BanknoteIcon } from 'lucide-react';
import type { APIResponse } from '@esm-front/shared/types';
import type {
	CashType,
	PaymentMethodType,
	TransactionsCategory,
	TransactionsTypes,
} from '@esm-front/shared/types';
import { useMutation, useQuery } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../main';
import useUserStore from '../../../store/useUserDataStore';
import {
	type PaySalaryFormSchemaType,
	paySalarySchema,
} from '../schema/pay-salary';

// Stop-gap until Orval regenerates MarkSalaryPaidDto with the widened fields.
// Keeps the mutation payload typed without an `any` cast.
type MarkSalaryPaidPayload = {
	staff_salary_id: string;
	paid_by: string;
	cash_register_id: string;
	transaction_type_id: number;
	payment_method_id: number;
	amount: number;
	description?: string;
};

interface Props {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	salaryId: string;
	branchId: string;
	defaultAmount: number;
	defaultDescription: string;
	onSuccess?: () => void;
}

export function PaySalaryModal({
	open,
	onOpenChange,
	salaryId,
	branchId,
	defaultAmount,
	defaultDescription,
	onSuccess,
}: Props) {
	const { t } = useTranslation();
	const { userData } = useUserStore();

	// Typed mark-paid mutation via customFetcherEsm. Replaces the generated
	// hook whose Orval-typed DTO doesn't yet include the widened fields.
	const markPaidMutation = useMutation({
		mutationFn: (payload: MarkSalaryPaidPayload) =>
			customFetcherEsm({
				url: '/api/salary/mark-paid',
				method: 'PUT',
				data: payload,
			}),
	});

	const { data: cashRegister, isLoading: cashRegisterLoading } =
		useCashRegisterControllerFindAll<Array<CashType>>(
			{ branch_id: branchId },
			{
				query: {
					enabled: !!branchId && open,
					queryKey: ['cash-register', { branch_id: branchId }],
				},
			},
		);

	// Resolve OUTCOME category id once so the API call can server-side
	// filter by transaction_category_id (mirroring CheckoutPage/OutComeForm,
	// which gets its OUTCOME id from URL state in the parent tab nav).
	const { data: categories } = useQuery<TransactionsCategory[]>({
		queryKey: ['transaction-categories'],
		queryFn: () =>
			customFetcherEsm<TransactionsCategory[]>({
				url: '/api/transaction-category',
				method: 'GET',
			}),
		enabled: open,
	});
	const outcomeCategoryId = useMemo(
		() =>
			(categories ?? []).find((c) => c.type === TransactionsTypeEnum.OUTCOME)?.id,
		[categories],
	);

	const {
		data: transactionTypes,
		isLoading: transactionTypesLoading,
		refetch: refetchTransactionTypes,
	} = useTransactionTypesControllerGetTransactionTypes<
		APIResponse<TransactionsTypes>
	>(
		{
			branch_id: branchId,
			transaction_category_id: outcomeCategoryId,
			pageable: false,
		},
		{
			query: {
				enabled: !!branchId && !!outcomeCategoryId && open,
			},
		},
	);

	const { data: paymentMethods, isLoading: paymentMethodsLoading } =
		usePaymentMethodControllerFindAll<Array<PaymentMethodType>>(
			{ branch_id: branchId, creator_type: 'CLIENT' },
			{ query: { enabled: !!branchId && open } },
		);

	const mainRegisterId = useMemo(
		() => cashRegister?.find((r) => r.is_main === true)?.id,
		[cashRegister],
	);

	const form = useForm<PaySalaryFormSchemaType>({
		resolver: zodResolver(paySalarySchema(t)),
		mode: 'onChange',
		defaultValues: {
			cash_register_id: mainRegisterId,
			amount: defaultAmount,
			description: defaultDescription,
		},
	});

	useEffect(() => {
		if (!open) return;
		form.reset({
			cash_register_id: mainRegisterId,
			amount: defaultAmount,
			description: defaultDescription,
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open, mainRegisterId, defaultAmount, defaultDescription]);

	const cash_register_options = useCreateSelectOptions(cashRegister, {
		labelKey: 'name',
		valueKey: 'id',
	});

	// API already filters by transaction_category_id (OUTCOME), so the list
	// is server-narrowed. Backend additionally guards STAFF-subject on submit
	// (`TRANSACTION_TYPE_MUST_BE_STAFF`).
	const transactionTypeOptions = useCreateSelectOptions(transactionTypes?.data, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	const paymentMethodsOptions = useCreateSelectOptions(paymentMethods, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	function onSubmit(data: PaySalaryFormSchemaType) {
		if (!userData?.id) {
			toast.error(t('Filial topilmadi'));
			return;
		}
		markPaidMutation.mutate(
			{
				staff_salary_id: salaryId,
				paid_by: userData.id,
				cash_register_id: data.cash_register_id,
				transaction_type_id: +data.transaction_type_id,
				payment_method_id: +data.payment_method_id,
				amount: data.amount,
				description: data.description,
			},
			{
				onSuccess: () => {
					toast.success(t("Maosh muvaffaqiyatli to'landi"));
					queryClient.invalidateQueries({ queryKey: ['salary'] });
					queryClient.invalidateQueries({ queryKey: ['salary-record', salaryId] });
					queryClient.invalidateQueries({ queryKey: ['cash-register'] });
					queryClient.invalidateQueries({ queryKey: ['transaction'] });
					onOpenChange(false);
					onSuccess?.();
				},
				onError: (error) => handleApiError(error),
			},
		);
	}

	return (
		<Credenza open={open} onOpenChange={onOpenChange}>
			<CredenzaContent className="px-0 pb-0">
				<CredenzaHeader className="px-4">
					<Button
						type="button"
						variant="outline"
						size="icon"
						className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
					>
						<BanknoteIcon className="h-5 w-5" />
					</Button>
					<CredenzaTitle className="my-2 font-medium">
						{t("Maoshni to'lash")}
					</CredenzaTitle>
				</CredenzaHeader>
				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(onSubmit)}
						className="h-full overflow-y-auto flex-col justify-around"
					>
						<div className="flex h-full flex-col gap-3 px-4">
							<FormField
								name="cash_register_id"
								control={form.control}
								render={({ field }) => (
									<FormItem>
										<FormLabel isRequired>{t('Xamyon')}</FormLabel>
										<FormControl>
											<ReactSelect
												{...field}
												isClearable
												isSearchable
												isLoading={cashRegisterLoading}
												options={cash_register_options}
												placeholder={t('Xamyonni tanlang')}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								name="transaction_type_id"
								control={form.control}
								render={({ field }) => (
									<FormItem>
										<FormLabel isRequired>{t('Tranzaksiya turi')}</FormLabel>
										<FormControl>
											<ReactSelect
												onChange={(value) => field.onChange(value ? String(value) : '')}
												value={String(field.value ?? '')}
												isClearable
												isSearchable
												isLoading={transactionTypesLoading}
												options={transactionTypeOptions}
												createURL="/settings?current=transaction-types"
												refetchAfterRedirect={refetchTransactionTypes}
												placeholder={t('Tranzaksiya turi tanlang')}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								name="payment_method_id"
								control={form.control}
								render={({ field }) => (
									<FormItem>
										<FormLabel isRequired>{t('Tulov turi')}</FormLabel>
										<FormControl>
											<ReactSelect
												onChange={(value) => field.onChange(value ? String(value) : '')}
												value={String(field.value ?? '')}
												isClearable
												isSearchable
												isLoading={paymentMethodsLoading}
												options={paymentMethodsOptions}
												placeholder={t('Tulov turini tanlang')}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormNumberInput
								name="amount"
								control={form.control}
								label={t('Qiymat')}
								suffix="so'm"
								thousandSeparator=" "
								decimalScale={2}
								placeholder={t('Qiymatni kiriting')}
								isRequired
							/>
							<FormField
								name="description"
								control={form.control}
								render={({ field }) => (
									<FormItem className="mb-2 space-y-1">
										<FormLabel>{t('Izoh')}</FormLabel>
										<FormControl>
											<Textarea {...field} placeholder={t('Izoh kiriting')} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>
						<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
							<div className="flex w-full justify-center gap-4 p-4 align-middle">
								<CredenzaClose asChild>
									<Button
										variant="outline"
										type="button"
										disabled={markPaidMutation.isPending}
										className="w-full shadow-none hover:bg-background"
									>
										{t('Bekor qilish')}
									</Button>
								</CredenzaClose>
								<Button
									className="w-full"
									loading={markPaidMutation.isPending}
									type="submit"
								>
									{t('Saqlash')}
								</Button>
							</div>
						</CredenzaFooter>
					</form>
				</Form>
			</CredenzaContent>
		</Credenza>
	);
}
