import { parseAsString, useQueryState } from 'nuqs';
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
import type { StudentNotesType } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { EditIcon, MoreVertical, Trash2Icon } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useDeleteStudentNotes } from '../_hooks/useDeleteStudentNotes';

interface Props {
	setActions: SetPageActions;
	data: StudentNotesType[];
}

export const NotesMobileResponsiveCard: FC<Props> = ({ setActions, data }) => {
	const { handleDelete } = useDeleteStudentNotes();

	const [id, setId] = useQueryState('id', parseAsString);

	function handleEditStudentNotes(id: string) {
		if (!id) {
			setId(id);
		}
		setActions({
			isOpen: true,
			type: 'update',
		});
	}

	const { t } = useTranslation();

	const { take, page } = usePagination();

	return (
		<>
			{data?.map((element, index) => {
				return (
					<Card key={element.id} className="my-2 w-full shadow-sm">
						<CardHeader className="rounded-md border-b bg-secondary p-2 px-4">
							<div className="flex items-center justify-between">
								<h2>
									№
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
													handleEditStudentNotes(element?.id);
												}}
												className="flex cursor-pointer gap-2 text-sm"
											>
												<EditIcon size={ACTIONS_ICON_SIZE} />
												{t('Tahrirlash')}
											</DropdownMenuItem>
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													handleDelete(element?.id);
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
						<CardContent className="p-4">
							<ul>
								<CardListSection
									content={
										<EllipsesText
											align="center"
											side="bottom"
											name={element?.description}
											className="max-w-72"
										/>
									}
									label={'Izoh'}
								/>
								<CardListSection
									label="Sana"
									content={formatDateLocal(element?.created_at)}
								/>
								<CardListSection
									label="Tominidan yaratilgan"
									content={`${element?.created_by?.first_name} ${element.created_by?.last_name}`}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
};
