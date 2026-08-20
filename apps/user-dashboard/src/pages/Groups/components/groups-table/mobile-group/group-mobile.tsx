import { CourseType } from '@esm-front/shared';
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
	GroupOfStudentBadge,
} from '@esm-front/shared-ui';
import type { GroupData } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { MinusIcon, MoreVertical, Pen, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useDeleteGroup } from '../../../hooks/useDeleteGroup';

interface Props {
	readonly data: GroupData[];
}

export function GroupMobile({ data }: Props) {
	const { handleDeleteGroup } = useDeleteGroup();
	const { page, take } = usePagination();
	const navigate = useNavigate();
	const { t } = useTranslation();

	const update = (id: string) => {
		navigate(`/groups/create?id=${id}`);
	};

	return (
		<>
			{data?.map((element, index) => {
				const groupType =
					element?.group_type === CourseType.ONLINE ? t('Online') : t('Offline');
				return (
					<Card
						onClick={(event) => {
							event.stopPropagation();
							navigate(`/groups/${element.id}`);
						}}
						key={element.id}
						className="my-2 w-full"
					>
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
								<DropdownMenu>
									<DropdownMenuTrigger onClick={(e) => e.stopPropagation()} asChild>
										<div className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm bg-gray-100 hover:bg-gray-200 dark:bg-gray-900">
											<MoreVertical size={ACTIONS_ICON_SIZE} />
										</div>
									</DropdownMenuTrigger>
									<DropdownMenuContent className="bg-background">
										<DropdownMenuLabel>{t('Amallar')}</DropdownMenuLabel>
										<DropdownMenuSeparator />
										<DropdownMenuItem
											className="flex cursor-pointer gap-2"
											onClick={(e) => {
												e.stopPropagation();
												update(element?.id);
											}}
										>
											<Pen size={ACTIONS_ICON_SIZE} />
											{t('Tahrirlash')}
										</DropdownMenuItem>
										<DropdownMenuItem
											onClick={(e) => {
												e.stopPropagation();
												handleDeleteGroup(element?.id);
											}}
											className="flex cursor-pointer gap-2 text-red-500 hover:bg-destructive/10 hover:text-destructive"
										>
											<Trash2 size={ACTIONS_ICON_SIZE} />
											{t("O'chirish")}
										</DropdownMenuItem>
									</DropdownMenuContent>
								</DropdownMenu>
							</div>
						</CardHeader>
						<CardContent className="p-2">
							<ul>
								<CardListSection
									content={
										<EllipsesText
											name={element?.name}
											side="bottom"
											align="center"
											className="max-w-xs"
										/>
									}
									label={t('Guruh nomi')}
								/>

								<CardListSection
									content={
										element?.course ? (
											<EllipsesText
												className="max-w-xs"
												name={element?.course?.name}
												side="bottom"
												align="center"
											/>
										) : (
											<MinusIcon />
										)
									}
									label={t('Kurslar')}
								/>
								<CardListSection
									content={
										<span>
											{element?.teacher ? (
												`${element?.teacher?.first_name} ${element?.teacher?.last_name}`
											) : (
												<MinusIcon />
											)}
										</span>
									}
									label={t("O'qituvchi")}
								/>
								<CardListSection
									content={<GroupOfStudentBadge status={element?.status} />}
									label={t('Guruh holati')}
								/>
								<CardListSection
									content={
										<>
											{formatDateLocal(element?.started_at)} {'-'}&nbsp;
											{formatDateLocal(element?.completed_at)}
										</>
									}
									label={t('Dan - Gacha')}
								/>
								<CardListSection
									content={
										<span>
											{element?.room ? `${element?.room?.name}` : <MinusIcon />}
										</span>
									}
									label={t('Xona')}
								/>
								<CardListSection content={groupType} label={t('Guruh turi')} />
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
}
