import { usePagination } from '@esm-front/shared/hooks';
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
	DropdownMenuTrigger,
	EllipsesText,
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { TStudentDiscountResult } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
	formatNumberWithSpace,
} from '@esm-front/shared/utils';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { EditIcon, MoreVertical, Trash2Icon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useDeleteGroupDiscount } from '../_hooks/useDeleteGroupDiscount';

interface Props {
	readonly data: TStudentDiscountResult[];
	readonly setActions: SetPageActions;
}

export function MobileDiscountCard({ data, setActions }: Props) {
	const { t } = useTranslation();
	const { page, take } = usePagination();

	const [, setId] = useQueryState('id', parseAsString);

	const { deleteGroupDiscountById } = useDeleteGroupDiscount({ setActions });

	const updateGroupDiscountById = (discountId: string) => {
		setId(discountId);
		setActions({ isOpen: true, type: 'update' });
	};

	return (
		<>
			{data?.map((element, index) => {
				return (
					<Card key={element?.id} className="my-2 w-full">
						{/* Card Header */}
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
										<DropdownMenuTrigger onClick={(e) => e.stopPropagation()} asChild>
											<div className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm bg-gray-100 hover:bg-gray-200 dark:bg-gray-900">
												<MoreVertical size={ACTIONS_ICON_SIZE} />
											</div>
										</DropdownMenuTrigger>
										<DropdownMenuContent
											side="right"
											className="w-full max-w-lg rounded-sm bg-background shadow-lg border-none"
										>
											<DropdownMenuLabel>{t('Amallar')}</DropdownMenuLabel>
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													updateGroupDiscountById(element?.id);
												}}
												className="flex cursor-pointer gap-2 text-sm"
											>
												<EditIcon size={ACTIONS_ICON_SIZE} />
												{t('Tahrirlash')}
											</DropdownMenuItem>
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													deleteGroupDiscountById(element?.id);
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
									content={
										<EllipsesText
											name={`${element?.student?.first_name} ${element?.student?.last_name}`}
											side="bottom"
											align="start"
										/>
									}
									label={t('FIO')}
								/>
								<CardListSection
									content={
										<p>
											{formatNumberWithSpace(element?.real_price)} {t("so'm")}
										</p>
									}
									label={t('Kurs narxi')}
								/>

								<CardListSection
									content={
										<p>
											{formatNumberWithSpace(element?.discount_price)}&nbsp;
											{t("so'm")}
										</p>
									}
									label={t('Chegirmali narx')}
								/>

								<CardListSection
									label={t('Dan')}
									content={<p>{formatDateLocal(element?.from_date)}</p>}
								/>

								<CardListSection
									label={t('Gacha')}
									content={<p>{formatDateLocal(element?.to_date)}</p>}
								/>

								<CardListSection
									label={t('Sabab')}
									content={
										<EllipsesText
											side="bottom"
											align="center"
											name={element?.description}
										/>
									}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
}
