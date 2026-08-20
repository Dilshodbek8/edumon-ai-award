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
import type { RestDayType } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { EditIcon, MoreVertical, Trash2Icon } from 'lucide-react';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { useDeleteDayOffs } from '../../_hooks/useDeleteDayOffs';

type Props = {
	setOpen: Dispatch<SetStateAction<boolean>>;
	data: RestDayType[];
};

const MobileDayOffs: FC<Props> = ({ data, setOpen }: Props) => {
	const { t } = useTranslation();
	const { page, take } = usePagination();

	const [, setId] = useQueryState('id', parseAsString);

	const handleUpdateDayOffs = (id: string) => {
		setId(id);
		setOpen(true);
	};

	const { delDayoffs } = useDeleteDayOffs();

	return (
		<>
			{data?.map((element, index) => {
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
													handleUpdateDayOffs(element?.id);
												}}
												className="flex cursor-pointer gap-2 text-sm"
											>
												<EditIcon size={ACTIONS_ICON_SIZE} />
												{t('Tahrirlash')}
											</DropdownMenuItem>
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													delDayoffs(element?.id);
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
											side="bottom"
											align="center"
											name={element?.description}
										/>
									}
									label={t('Sabab')}
								/>
								<CardListSection
									content={formatDateLocal(element?.from_date)}
									label={t('Dan')}
								/>

								<CardListSection
									content={formatDateLocal(element?.to_date)}
									label={t('Gacha')}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
};

export default MobileDayOffs;
