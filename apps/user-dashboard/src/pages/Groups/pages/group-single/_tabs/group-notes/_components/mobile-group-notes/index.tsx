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
import type { GroupNotesType } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { EditIcon, MoreVertical, Trash2Icon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useDeleteGroupNotes } from '../../_hooks/useDeleteGroupNotes';

interface Props {
	readonly data: GroupNotesType[];
	readonly setActions: SetPageActions;
}

export function MobileGroupNotes({ data, setActions }: Props) {
	const { take, page } = usePagination();
	const { t } = useTranslation();

	const [, setId] = useQueryState('id', parseAsString);

	const updateGroupDiscountById = (noteId: string) => {
		setId(noteId);
		setActions({ isOpen: true, type: 'update' });
	};

	const { deleteGroupNotesById } = useDeleteGroupNotes();

	return (
		<>
			{data?.map((element, index) => {
				const hasLink = element?.board_id && element?.task_id;
				return (
					<Card key={element?.id} className="my-2 w-full">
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
													deleteGroupNotesById(element?.id);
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
										<EllipsesText side="bottom" align="center" name={element?.note} />
									}
									label={t('Izoh')}
								/>

								<CardListSection
									label={t('Xodim')}
									content={
										<p>
											{`${element?.created_by?.first_name} ${element?.created_by?.last_name}`}
										</p>
									}
								/>

								<CardListSection
									label={t('Havola')}
									content={
										hasLink ? (
											<Link
												className="text-primary underline"
												to={`/kanban/${element?.board_id}?task_id=${element?.task_id}`}
											>
												{t("Vazifani ko'rish")}
											</Link>
										) : (
											<button
												disabled
												type="button"
												className="text-muted-foreground cursor-not-allowed"
											>
												{t("Vazifani ko'rish")}
											</button>
										)
									}
								/>

								<CardListSection
									label={t('Sana')}
									content={formatDateLocal(element?.created_at)}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
}
