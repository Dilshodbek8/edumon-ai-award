import { useTranslationHook, usePagination } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import {
	Card,
	CardContent,
	CardHeader,
	CardListSection,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
	EllipsesText,
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { TransactionsTypes } from '@esm-front/shared/types';
import { calculatePaginatedRowIndex } from '@esm-front/shared/utils';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { EditIcon, MoreVertical, Trash2Icon } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { transactionSubject } from '../../constants/transaction-subject';
import { useDeleteTransactionTypes } from '../../hooks/useDeleteTransactionTypes';

interface Props {
	readonly transaction_types: TransactionsTypes[];
	readonly setActions: SetPageActions;
}

export const MobileTransactionsTypesCard: FC<Props> = ({
	transaction_types,
	setActions,
}) => {
	const { t } = useTranslation();

	const [, setId] = useQueryState('id', parseAsString);

	const { page, take } = usePagination();
	const { handleDeleteTransactionType } = useDeleteTransactionTypes();

	const { translate } = useTranslationHook();

	function handleUpdate(id: number) {
		setId(String(id));
		setActions({ isOpen: true, type: 'update' });
	}

	return (
		<>
			{transaction_types?.map((transaction_type, index) => {
				return (
					<Card key={transaction_type.id} className="my-2 w-full">
						<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
							<div className="flex items-center justify-between">
								<h2 className="font-normal text-sm">
									<span className="mr-1">№</span>
									{calculatePaginatedRowIndex({
										page,
										take,
										rowIndex: index,
									})}
								</h2>
								<div className="flex gap-2">
									<DropdownMenu>
										<DropdownMenuTrigger asChild>
											<div className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm bg-gray-100 hover:bg-gray-200 dark:bg-gray-900">
												<MoreVertical
													size={ACTIONS_ICON_SIZE}
													color="hsl(var(--foreground))"
												/>
											</div>
										</DropdownMenuTrigger>
										<DropdownMenuContent
											side="right"
											className="w-full max-w-lg rounded-sm bg-background shadow-lg border-none"
										>
											<DropdownMenuLabel>{t('Amallar')}</DropdownMenuLabel>
											<DropdownMenuSeparator />
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													handleUpdate(transaction_type.id);
												}}
												className="flex cursor-pointer gap-2 text-sm"
											>
												<EditIcon size={ACTIONS_ICON_SIZE} />
												{t('Tahrirlash')}
											</DropdownMenuItem>
											<DropdownMenuSeparator />
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													handleDeleteTransactionType(transaction_type?.id);
												}}
												className="flex cursor-pointer gap-2 text-red-500 text-sm hover:text-destructive hover:bg-destructive/10"
											>
												<Trash2Icon size={ACTIONS_ICON_SIZE} />
												{t("O'chirish")}
											</DropdownMenuItem>
										</DropdownMenuContent>
									</DropdownMenu>
								</div>
							</div>
						</CardHeader>
						<CardContent className="p-2">
							<ul>
								<CardListSection
									content={<EllipsesText name={transaction_type?.name_uz} />}
									label={t('Nomi (UZ)')}
								/>
								<CardListSection
									content={<EllipsesText name={transaction_type?.name_ru || '-'} />}
									label={t('Nomi (RU)')}
								/>
								<CardListSection
									content={<EllipsesText name={transaction_type?.name_en || '-'} />}
									label={t('Nomi (EN)')}
								/>
								<CardListSection
									content={translate(transaction_type?.transaction_category, 'name')}
									label={t('Kategoriyasi')}
								/>
								<CardListSection
									content={
										transactionSubject.find(
											(item) => item.value === transaction_type?.transaction_subject,
										)?.label
									}
									label={t('Tranzaksiya obyekti')}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
};
