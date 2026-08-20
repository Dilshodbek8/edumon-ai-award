import { useDeviceWidth, usePagination } from '@esm-front/shared/hooks';
import {
	Badge,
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
	cn,
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { LeadSourceType } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	shareSubmissionURL,
} from '@esm-front/shared/utils';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { EditIcon, MinusIcon, MoreVertical, Trash2Icon } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import { useDeleteLeadSource } from '../../_hooks/useDeleteLeadSource';

interface Props {
	readonly setActions: SetPageActions;
	readonly data: LeadSourceType[];
}

export const MobileLeadSource: FC<Props> = ({ setActions, data }) => {
	const { t } = useTranslation();
	const { isMobile } = useDeviceWidth();

	/** Query Hook */
	const [, setId] = useQueryState('id', parseAsString);
	const { userData } = useUserStore();

	/** Handle Delete Lead Function */
	const { handleDeleteLeadSource } = useDeleteLeadSource();

	const { take, page } = usePagination();

	/* Handle Update Function */
	const updateLeadSourceById = (id: string) => {
		setId(id);
		setActions({ isOpen: true, type: 'update' });
	};

	return (
		<>
			{data?.map((element, index) => {
				return (
					<Card key={element.id} className="my-2 w-full shadow-sm">
						<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
							<div className="flex items-center justify-between">
								<h2 className="font-normal text-sm">
									Nº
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
										<DropdownMenuContent className="w-full max-w-lg rounded-sm bg-background shadow-lg border-none">
											<DropdownMenuLabel>{t('Amallar')}</DropdownMenuLabel>
											<DropdownMenuSeparator />
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													updateLeadSourceById(element.id);
												}}
												className="flex cursor-pointer gap-2 text-sm"
											>
												<EditIcon size={ACTIONS_ICON_SIZE} />
												{t('Tahrirlash')}
											</DropdownMenuItem>
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													handleDeleteLeadSource(element.id);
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
										<EllipsesText name={element?.name} side="bottom" align="start" />
									}
									label={t('Nomi')}
								/>
								<CardListSection
									content={
										<Badge
											className={cn('bg-green-500 text-white dark:bg-background', {
												'bg-red-500': !element?.standard_form_id,
											})}
											variant="outline"
										>
											{element?.standard_form_id ? t('Mavjud') : t('Mavjud emas')}
										</Badge>
									}
									label={t('Dinamik Shakl')}
								/>
								<CardListSection
									content={
										element?.standard_form?.shareURL ? (
											<Link
												target="_blank"
												className="text-blue-500 underline"
												to={shareSubmissionURL(
													element?.standard_form?.shareURL,
													userData?.active_branch_id as string,
												)}
											>
												{t('Batafsil')}
											</Link>
										) : (
											<MinusIcon />
										)
									}
									label={t('Havola')}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
};
