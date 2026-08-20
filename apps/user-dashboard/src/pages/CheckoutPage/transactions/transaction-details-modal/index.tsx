import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	EllipsesText,
	Label,
} from '@esm-front/shared-ui';
import { TransactionsTypeEnum } from '@esm-front/shared/enum';
import type {
	Transactions,
	TransactionsCategory,
} from '@esm-front/shared/types';
import { formatCurrency, formatDateLocal } from '@esm-front/shared/utils';
import {
	ArrowDown01,
	ArrowDownIcon,
	ArrowUpIcon,
	MinusIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props {
	transaction: Transactions | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

function TransactionDetailsModal({ transaction, open, onOpenChange }: Props) {
	const { t } = useTranslation();
	const { translate } = useTranslationHook();

	if (!transaction) return null;

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-xl w-full">
				<DialogHeader>
					<DialogTitle>{t('Tranzaksiya tafsilotlari')}</DialogTitle>
					<DialogDescription>
						{t("Oxirgi tranzaktsiyangiz tafsilotlarini ko'ring.")}
					</DialogDescription>
				</DialogHeader>
				<div className="no-scrollbar grid max-h-500 gap-4 overflow-y-auto py-4">
					<div className="flex items-center justify-center">
						<TransactionStatusCheck
							transaction_category={transaction?.transaction_category!}
						/>
					</div>
					<div className="flex items-center justify-center">
						<span className="font-medium lg:text-xl text-lg">
							{formatCurrency(transaction.amount, 'uz-UZ', 'UZS', 0)}
						</span>
					</div>
					<div className="flex items-center justify-between">
						<Label htmlFor="transaction-id" className="text-right">
							{t('Tomonidan yaratilgan')}
						</Label>
						<div id="transaction-id" className="col-span-3 font-medium text-sm">
							{transaction?.createdBy ? (
								`${transaction?.createdBy?.first_name} ${transaction?.createdBy?.last_name}`
							) : (
								<MinusIcon className="h-5 w-5" />
							)}
						</div>
					</div>

					<div className="flex items-center justify-between">
						<Label htmlFor="transaction-id" className="text-right">
							{t('Xamyon')}
						</Label>
						<div id="transaction-id" className="col-span-3 font-medium text-sm">
							{transaction.cash_register?.name}
						</div>
					</div>
					<div className="flex items-center justify-between">
						<Label htmlFor="transaction-id" className="text-right">
							{t('Transaktsiya turi')}
						</Label>
						<div id="transaction-id" className="col-span-3 font-medium text-sm">
							<EllipsesText
								className="max-w-48 md:max-w-sm"
								side="bottom"
								align="start"
								name={translate(transaction?.transaction_type, 'name')}
							/>
						</div>
					</div>
					<div className="flex items-center justify-between">
						<Label htmlFor="date" className="text-right">
							{t('Sana')}
						</Label>
						<div id="date" className="col-span-3 font-medium text-sm">
							{formatDateLocal(transaction.created_at)}
						</div>
					</div>
					<div className="flex items-center justify-between">
						<Label htmlFor="payment-method" className="text-right">
							{t('Tulov turi')}
						</Label>
						<div id="payment-method" className="col-span-3 font-medium text-sm">
							{translate(transaction?.payment_method, 'name')}
						</div>
					</div>

					<div className="flex items-center justify-between">
						<Label htmlFor="transaction-id" className="text-right">
							{t('Talaba')}
						</Label>
						<div id="transaction-id" className="col-span-3 font-medium text-sm">
							{transaction?.student ? (
								`${transaction?.student?.first_name} ${transaction?.student?.last_name}`
							) : (
								<MinusIcon className="h-5 w-5" />
							)}
						</div>
					</div>

					{transaction?.allocations && transaction.allocations.length > 0 ? (
						<div className="rounded-md border border-border/60 bg-secondary/20 p-3">
							<Label className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
								{t('Guruhlar bo‘yicha taqsimlash')}
							</Label>
							<div className="divide-y divide-border/50">
								{transaction.allocations.map((a) => (
									<div
										key={a.id}
										className="flex items-center justify-between gap-3 py-1.5 text-sm"
									>
										<span className="truncate">{a.group?.name ?? '—'}</span>
										<span className="font-mono tabular-nums">
											{formatCurrency(a.amount, 'uz-UZ', 'UZS', 0)}
										</span>
									</div>
								))}
								<div className="flex items-center justify-between gap-3 pt-2 text-sm font-medium">
									<span>{t('Jami')}</span>
									<span className="font-mono tabular-nums">
										{formatCurrency(transaction.amount, 'uz-UZ', 'UZS', 0)}
									</span>
								</div>
							</div>
						</div>
					) : (
						<div className="flex items-center justify-between">
							<Label htmlFor="transaction-id" className="text-right">
								{t('Talabani guruhi')}
							</Label>
							<div id="transaction-id" className="col-span-3 font-medium text-sm">
								{transaction?.group ? (
									transaction?.group?.name
								) : (
									<MinusIcon className="h-5 w-5" />
								)}
							</div>
						</div>
					)}

					<div className="flex items-center justify-between">
						<Label htmlFor="employee" className="text-right">
							{t('Xodim')}
						</Label>
						<div id="employee" className="col-span-3 font-medium text-sm">
							{transaction?.staff ? (
								`${transaction?.staff?.first_name} ${transaction?.staff?.last_name}`
							) : (
								<MinusIcon className="h-5 w-5" />
							)}
						</div>
					</div>

					<div className="flex items-center justify-between">
						<Label htmlFor="description" className="text-right">
							{t('Izoh')}
						</Label>
						<div id="description" className="col-span-3 font-medium text-sm">
							{transaction.description ? (
								<EllipsesText
									className="max-w-48 md:max-w-xs"
									name={transaction.description}
									side="bottom"
									align="start"
								/>
							) : (
								<MinusIcon />
							)}
						</div>
					</div>
					<div className="flex items-center justify-between">
						<Label htmlFor="status" className="text-right">
							{t('Tranzaksiya toifasi')}
						</Label>
						<div id="status" className="col-span-3 font-medium text-sm">
							{translate(transaction.transaction_category, 'name')}
						</div>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
}

function TransactionStatusCheck({
	transaction_category,
}: {
	transaction_category: TransactionsCategory;
}) {
	const iconMap = {
		[TransactionsTypeEnum.INCOME]: {
			Icon: ArrowDownIcon,
			color: 'text-green-500',
		},
		[TransactionsTypeEnum.OUTCOME]: {
			Icon: ArrowUpIcon,
			color: 'text-red-500',
		},
		[TransactionsTypeEnum.TRANSFER]: {
			Icon: ArrowDown01,
			color: 'text-orange-500',
		},
	};

	const { Icon, color } =
		iconMap[transaction_category.type as keyof typeof iconMap] ||
		iconMap[TransactionsTypeEnum.INCOME];

	return <Icon className={`h-12 w-12 ${color}`} />;
}

export default TransactionDetailsModal;
