import { useCashRegisterControllerFindAll } from '@esm-front/shared';
import { useLocale } from '@esm-front/shared/hooks';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	DynamicBreadcrumbs,
	EmptyPlaceholder,
	Form,
	Wrapper,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { CashType } from '@esm-front/shared/types';
import { formatCurrency } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { AxiosError } from 'axios';
import { Coins, SparklesIcon, WalletIcon } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import useUserStore from '../../store/useUserDataStore';
import { CashCardSkeleton } from './components/cash-card-skeleton';
import { CashRegisterGrid } from './components/cashRegisterGrid';
import { AddNewCheckoutForm } from './components/checkout-form';
import { type checkoutFormSchemaType, checkoutSchema } from './schema';
import Transactions from './transactions';

export default function CheckOutPage() {
	const { userData } = useUserStore();
	const { t } = useTranslation();
	const { currentLocalDateStringLang } = useLocale();
	const [, setId] = useQueryState('id', parseAsString);
	const [filterType] = useQueryState('filter_type', parseAsString);
	const [selectedCategory] = useQueryState('selectedCategory', parseAsString);
	const [filterCash] = useQueryState('filter_cash', parseAsString);
	const [fromDate] = useQueryState('from_date', parseAsString);
	const [toDate] = useQueryState('to_date', parseAsString);

	const [actions, setActions] = useState<PageActionsProps>({
		isOpen: false,
		type: 'create',
	});

	const hasFilterOptions = [
		filterType,
		selectedCategory,
		filterCash,
		fromDate,
		toDate,
	]?.some(Boolean);

	// Initializer opens the panel on mount when URL carries filters, so
	// saved/shared links land open. Later toggles remain under the user's control.
	const [isFilterOpen, setIsFilterOpen] = useState<boolean>(hasFilterOptions);

	const {
		data: cashRegisterResult,
		isLoading,
		error,
	} = useCashRegisterControllerFindAll<Array<CashType>>(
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

	const form = useForm<checkoutFormSchemaType>({
		resolver: zodResolver(checkoutSchema(t)),
		mode: 'onChange',
		defaultValues: {
			initialPrice: undefined,
			name: undefined,
			transfer_to_main: false,
		},
	});

	const {
		formState: { isDirty },
	} = form;

	const openCreateAction = useCallback(() => {
		setActions({ isOpen: true, type: 'create' });
	}, []);

	const noCashRegister = useMemo(
		() => cashRegisterResult && cashRegisterResult.length === 0,
		[cashRegisterResult],
	);

	const totalBalance = useMemo(
		() =>
			(cashRegisterResult ?? []).reduce(
				(sum, c) => sum + (Number(c?.balance) || 0),
				0,
			),
		[cashRegisterResult],
	);

	const registerCount = cashRegisterResult?.length ?? 0;
	const mainRegister = cashRegisterResult?.find((c) => c?.is_main);

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			setActions({ isOpen: modalState, type: 'create' });
			form.reset();
		},
	});

	if (isLoading) {
		return (
			<div className="my-3 grid grid-cols-1 gap-6 px-2 md:grid-cols-2 lg:grid-cols-3">
				{Array.from({ length: 3 }).map((_, index) => (
					<CashCardSkeleton key={index} />
				))}
			</div>
		);
	}

	if (error instanceof AxiosError) {
		throw new Error(error.response?.data.message);
	}

	return (
		<Form {...form}>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Kassalar'),
							link: '/check-out',
						},
					]}
				/>
			</div>

			<Wrapper>
				{!noCashRegister && (
					<section
						aria-label={t('Kassalar sarlavhasi')}
						className="relative mb-3 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 overflow-hidden rounded-xl border border-slate-200/80 bg-gradient-to-r from-white via-white to-primary/[0.06] px-4 py-2.5 dark:border-slate-800 dark:from-slate-950 dark:via-slate-950 dark:to-primary/10"
					>
						<div
							aria-hidden="true"
							className="pointer-events-none absolute -right-16 -top-10 h-28 w-28 rounded-full bg-primary/15 blur-2xl"
						/>

						<div className="relative flex min-w-0 items-center gap-3">
							<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
								<SparklesIcon className="h-3.5 w-3.5" />
							</span>
							<div className="flex min-w-0 flex-col leading-tight">
								<span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
									{t('Jami balans')}
								</span>
								<p className="font-mono text-lg font-medium tabular-nums tracking-tight md:text-xl">
									{formatCurrency(totalBalance, currentLocalDateStringLang, 'UZS', 0)}
								</p>
							</div>
						</div>

						<dl className="relative flex items-center gap-4 text-sm">
							<div className="flex items-center gap-1.5 border-l border-slate-200 pl-4 dark:border-slate-800">
								<dt className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
									{t('Kassalar')}
								</dt>
								<dd className="font-mono text-sm font-medium tabular-nums">
									{registerCount}
								</dd>
							</div>
							<div className="flex items-center gap-1.5 border-l border-slate-200 pl-4 dark:border-slate-800">
								<dt className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
									{t('Asosiy')}
								</dt>
								<dd
									className="max-w-[9rem] truncate text-sm font-medium"
									title={mainRegister?.name ?? '—'}
								>
									{mainRegister?.name ?? '—'}
								</dd>
							</div>
						</dl>
					</section>
				)}

				{noCashRegister && (
					<EmptyPlaceholder>
						<EmptyPlaceholder.Icon
							icon={<WalletIcon className="mx-auto h-8 w-8 text-gray-600" />}
						/>
						<EmptyPlaceholder.Title>
							{t("Kassalar ro'yhati mavjud emas")}
						</EmptyPlaceholder.Title>
						<EmptyPlaceholder.Description>
							{t("Ushbu filialga hali hech qanday kassa qo'shmagansiz.")}
						</EmptyPlaceholder.Description>
						<EmptyPlaceholder.Btn onClick={openCreateAction}>
							{t("Kassa qo'shish")}
						</EmptyPlaceholder.Btn>
					</EmptyPlaceholder>
				)}
				{!noCashRegister && (
					<CashRegisterGrid
						cashRegisterResult={cashRegisterResult}
						setActions={setActions}
					/>
				)}
				<Credenza
					open={actions.isOpen}
					onOpenChange={(open) => handleStateChange(open)}
				>
					<CredenzaContent className="px-0 pb-0">
						<CredenzaHeader className="px-4">
							<Button
								variant="outline"
								size="icon"
								type="button"
								className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
							>
								<Coins className="h-5 w-5" />
							</Button>
							<CredenzaTitle className="my-3 font-medium">
								{t("Kassa qo'shish")}
							</CredenzaTitle>
						</CredenzaHeader>
						<AddNewCheckoutForm setActions={setActions} />
					</CredenzaContent>
				</Credenza>
				<div className="h-10" />
				{!noCashRegister && (
					<Transactions
						filterOpen={isFilterOpen}
						setFilterOpen={setIsFilterOpen}
						cashRegisterResult={cashRegisterResult || []}
					/>
				)}
			</Wrapper>
		</Form>
	);
}
