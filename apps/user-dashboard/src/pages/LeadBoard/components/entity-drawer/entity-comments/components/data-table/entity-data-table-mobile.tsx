import { usePagination } from '@esm-front/shared/hooks';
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
import type { LeadCommentType } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { EditIcon, MinusIcon, MoreVertical, Trash2Icon } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import useLeadCommentActions from '../../hooks/use-entity-comment-actions';

interface Props {
	comments: Array<LeadCommentType>;
	setActions: SetPageActions;
}

const MobileLeadCommentsDataTable: FC<Props> = ({ comments, setActions }) => {
	const { t } = useTranslation();

	const { deleteLeadCommentById, updateLeadCommentById } = useLeadCommentActions(
		{ setActions },
	);

	const { take, page } = usePagination();

	if (!comments) return;

	return (
		<>
			{comments.map((comment, index) => {
				return (
					<Card key={comment.id} className="my-2 w-full">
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
											<DropdownMenuSeparator />
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													updateLeadCommentById(comment.id);
												}}
												className="flex cursor-pointer gap-2 text-sm"
											>
												<EditIcon size={ACTIONS_ICON_SIZE} />
												{t('Tahrirlash')}
											</DropdownMenuItem>
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													deleteLeadCommentById(comment.id);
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
										<EllipsesText side="bottom" align="center" name={comment?.text} />
									}
									label={t('Eslatma')}
								/>
								<CardListSection
									content={
										comment?.manager ? (
											`${comment?.manager?.first_name} ${comment?.manager?.last_name}`
										) : (
											<MinusIcon />
										)
									}
									label={t('Xodim')}
								/>
								<CardListSection
									content={comment?.should_warn ? t('Ha') : t("Yo'q")}
									label={t('Ogohlantirish')}
								/>
								<CardListSection
									content={
										comment?.warn_time ? (
											formatDateLocal(comment?.warn_time)
										) : (
											<MinusIcon />
										)
									}
									label={t('Ogohlantirish sanasi')}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
};

export default MobileLeadCommentsDataTable;
