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
	DropdownMenuTrigger,
	EllipsesText,
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { StudentNotifications } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { EditIcon, MoreVertical, Trash2Icon } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import useDeleteNotifications from '../_hooks/useDeleteNotifications';

interface MobileNotificationCardProps {
	notifications: StudentNotifications[];
	setActions: SetPageActions;
}

export const MobileNotificationCard: FC<MobileNotificationCardProps> = ({
	notifications,
	setActions,
}) => {
	const [id, setId] = useQueryState('id', parseAsString);
	const { t } = useTranslation();

	const { take, page } = usePagination();

	// Handle Delete Notifications Function
	const { handleDelete } = useDeleteNotifications();

	// Update Notifications Function
	function handleEditStudentNotification(id: string) {
		if (!id) {
			setId(id);
		}
		setActions({
			isOpen: true,
			type: 'update',
		});
	}

	return (
		<>
			{notifications.map((notification, index) => {
				return (
					<Card className="my-2 w-full" key={notification.id}>
						<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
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
											side={'right'}
											className="w-full max-w-lg rounded-sm bg-background shadow-lg border-none"
										>
											<DropdownMenuLabel>{t('Amallar')}</DropdownMenuLabel>
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													handleDelete(notification.id);
												}}
												className="flex cursor-pointer gap-2 text-red-500 text-sm hover:text-destructive hover:bg-destructive/10"
											>
												<Trash2Icon size={ACTIONS_ICON_SIZE} />
												{t("O'chirish")}
											</DropdownMenuItem>

											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													handleEditStudentNotification(notification.id);
												}}
												className="flex cursor-pointer gap-2 text-sm"
											>
												<EditIcon size={ACTIONS_ICON_SIZE} />
												{t('Tahrirlash')}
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
											align="center"
											side="bottom"
											name={notification?.description}
											className="max-w-72"
										/>
									}
									label="Eslatma"
								/>
								<CardListSection
									content={formatDateLocal(notification?.created_at)}
									label={t('Sana')}
								/>
								<CardListSection
									content={`${notification?.created_by?.first_name} ${notification?.created_by?.last_name}`}
									label={t('Tomonidan yaratilgan')}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
};
