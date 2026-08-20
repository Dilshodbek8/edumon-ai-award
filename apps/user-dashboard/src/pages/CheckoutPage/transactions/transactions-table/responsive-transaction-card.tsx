import { useLocale, usePagination } from '@esm-front/shared/hooks';
import {
	Card,
	CardContent,
	CardHeader,
	CardListSection,
	EllipsesText,
} from '@esm-front/shared-ui';
import { TransactionsTypeEnum } from '@esm-front/shared/enum';
import type { Transactions } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatCurrency,
	formatDateLocal,
} from '@esm-front/shared/utils';
import {
	ArrowDownIcon,
	ArrowLeftRightIcon,
	ArrowUpIcon,
	MinusIcon,
} from 'lucide-react';
import type { FC, JSX } from 'react';
import { useTranslation } from 'react-i18next';
import { getSubject } from './helpers';

interface Props {
	readonly transactions: Transactions[];
	readonly onSelect: (transaction: Transactions) => void;
}

const directionIcon = (type?: string): JSX.Element => {
	switch (type) {
		case TransactionsTypeEnum.INCOME:
			return <ArrowDownIcon className="h-4 w-4 text-green-500" />;
		case TransactionsTypeEnum.OUTCOME:
			return <ArrowUpIcon className="h-4 w-4 text-red-500" />;
		default:
			return <ArrowLeftRightIcon className="h-4 w-4 text-orange-500" />;
	}
};

export const ResponsiveTransactionCard: FC<Props> = ({
	transactions,
	onSelect,
}) => {
	const { take, page } = usePagination();
	const { currentLocalDateStringLang } = useLocale();
	const { t } = useTranslation();

	return (
		<>
			{transactions?.map((transaction, index) => {
				const rowIndex = calculatePaginatedRowIndex({
					page,
					take,
					rowIndex: index,
				});
				const subject = getSubject(transaction);

				return (
					<Card
						key={transaction?.id}
						onClick={() => onSelect(transaction)}
						className="my-2 w-full cursor-pointer transition-colors hover:bg-secondary/40"
					>
						<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
							<div className="flex items-center justify-between">
								<h2 className="font-normal text-sm">№ {rowIndex}</h2>
								{directionIcon(transaction?.transaction_category?.type)}
							</div>
						</CardHeader>

						<CardContent className="p-2">
							<ul>
								<CardListSection
									content={formatDateLocal(transaction?.created_at)}
									label={t('Sana')}
								/>
								<CardListSection
									content={formatCurrency(
										transaction?.amount,
										currentLocalDateStringLang,
										'UZS',
										0,
									)}
									label={t('Miqdori')}
								/>
								<CardListSection
									content={
										subject ? (
											<EllipsesText name={subject} side="bottom" align="start" />
										) : (
											<MinusIcon className="h-4 w-4" />
										)
									}
									label={t("Sub'ekt")}
								/>
								<CardListSection
									content={transaction?.cash_register?.name}
									label={t('Kassa')}
								/>
								<CardListSection
									content={transaction?.payment_method?.name_uz}
									label={t("To'lov turi")}
								/>
								{transaction?.allocations && transaction.allocations.length > 0 && (
									<CardListSection
										label={t('Guruhlar')}
										content={
											<div className="flex flex-col gap-0.5 text-xs">
												{transaction.allocations.map((a) => (
													<div
														key={a.id}
														className="flex items-center justify-between gap-2"
													>
														<span className="truncate">{a.group?.name ?? '—'}</span>
														<span className="font-mono tabular-nums text-muted-foreground">
															{formatCurrency(a.amount, currentLocalDateStringLang, 'UZS', 0)}
														</span>
													</div>
												))}
											</div>
										}
									/>
								)}
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
};
