import {
	handleApiError,
	useLeadBoardControllerDeleteLeadBoardLead,
} from '@esm-front/shared';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
	useConfirm,
} from '@esm-front/shared-ui';
import type { EntType } from '@esm-front/shared/types';
import { PermissionAction, PermissionType } from '@esm-front/shared/enum';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import PermissionChecker from '../../../../../../components/permission-handler/permissionChecker';
import { EllipsisVertical, Pen, Trash2, UserRoundPlus } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../../main';
import useUserStore from '../../../../../../store/useUserDataStore';
import useLastArchivedLeadId from '../../../store/useLastArchivedLeadId';

type Props = {
	readonly lead: EntType;
	readonly updateLead: (id: string) => void;
	readonly setIsOpenModal: Dispatch<SetStateAction<boolean>>;
};

export default function EntityPreviewMenuActions({
	updateLead,
	lead,
	setIsOpenModal,
}: Props) {
	const { setLastArchivedLeadId } = useLastArchivedLeadId();
	const { t } = useTranslation();
	const confirm = useConfirm();
	const { userData } = useUserStore();
	const deleteMutation = useLeadBoardControllerDeleteLeadBoardLead();

	const canUpdate = PermissionChecker({
		action: PermissionAction.UPDATE,
		type: PermissionType.LEAD_BOARD_LEAD,
	});
	const canDelete = PermissionChecker({
		action: PermissionAction.DELETE,
		type: PermissionType.LEAD_BOARD_LEAD,
	});

	const handleArchiveLead = (id: string) => {
		confirm({
			title: t('Haqiqatan ham bu leadni arxivlashni xohlaysizmi?'),
			body: t("Ushbu amalni ortga qaytarib bo'lmaydi."),
			cancelButton: t('Bekor qilish'),
			actionButton: t('Arxivlash'),
		}).then(() => {
			return deleteMutation.mutateAsync(
				{
					id,
					params: {
						created_by: userData?.worker_id || (userData?.id as string),
					},
				},
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['lead-board'] });
						toast.success('Lead muvaffaqiyatli arxivlandi');
						setLastArchivedLeadId(id);
					},
					onError: (err) => handleApiError(err),
				},
			);
		});
	};

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<button type="button" className="border-none p-0 outline-none">
					<EllipsisVertical size={ACTIONS_ICON_SIZE} />
				</button>
			</DropdownMenuTrigger>
			<DropdownMenuContent
				className="flex flex-col gap-1.5 bg-background p-1 shadow"
				side="bottom"
				align="end"
			>
				<DropdownMenuItem
					className="flex cursor-pointer gap-2 p-2"
					onClick={(e) => {
						e.stopPropagation();
						setIsOpenModal(true);
					}}
				>
					<UserRoundPlus size={ACTIONS_ICON_SIZE} />
					{t("Guruhga qo'shish")}
				</DropdownMenuItem>
				{canUpdate && (
					<DropdownMenuItem
						className="flex cursor-pointer gap-2 p-2"
						onClick={(e) => {
							e.stopPropagation();
							updateLead(lead?.id);
						}}
					>
						<Pen size={ACTIONS_ICON_SIZE} />
						{t('Tahrirlash')}
					</DropdownMenuItem>
				)}
				{canDelete && (
					<DropdownMenuItem
						onClick={(e) => {
							e.stopPropagation();
							handleArchiveLead(lead?.id);
						}}
						className="flex cursor-pointer gap-2 p-2 text-red-500"
					>
						<Trash2 size={ACTIONS_ICON_SIZE} />
						{t("O'chirish")}
					</DropdownMenuItem>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
