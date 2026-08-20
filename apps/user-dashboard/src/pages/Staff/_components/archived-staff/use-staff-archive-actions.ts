import {
	handleApiError,
	useOrgStaffControllerDeleteSingleStaff,
	useOrgStaffControllerDeleteStaffPermanently,
	useOrgStaffControllerRestoreStaff,
} from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { queryClient } from '@user-dashboard/main';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { ARCHIVE_RETENTION_DAYS } from '../../../Students/_components/archived-students/days-remaining';

/**
 * The three lifecycle actions for a staff member in this branch. Archiving
 * is reversible; deleting is not, and the backend refuses it unless the
 * staff member is archived first and has no groups still assigned to them.
 *
 * Archiving reuses the pre-existing "delete single staff" endpoint, which
 * now stamps `archived_at` instead of hard-deleting — there is no separate
 * archive endpoint.
 */
export const useStaffArchiveActions = () => {
	const confirm = useConfirm();
	const { t } = useTranslation();

	const archiveMutation = useOrgStaffControllerDeleteSingleStaff();
	const restoreMutation = useOrgStaffControllerRestoreStaff();
	const deleteMutation = useOrgStaffControllerDeleteStaffPermanently();

	// Both the active list and the archive read staff data, so refresh both.
	const refresh = () => {
		queryClient.invalidateQueries({ queryKey: ['org-staff'] });
		queryClient.invalidateQueries({ queryKey: ['archived-staff'] });
	};

	const archiveStaff = (id: string, name: string) => {
		confirm({
			title: t('{{name}} arxivga koʻchirilsinmi?', { name }),
			body: t(
				'Xodim roʻyxatdan yashiriladi. Arxivdan qaytarish mumkin, lekin {{days}} kundan keyin butunlay oʻchiriladi',
				{ days: ARCHIVE_RETENTION_DAYS },
			),
			actionButton: t('Arxivlash'),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			archiveMutation.mutate(
				{ id },
				{
					onSuccess: () => {
						refresh();
						toast.success(t('Xodim arxivga koʻchirildi'));
					},
					onError: (err) => handleApiError(err),
				},
			);
		});
	};

	const restoreStaff = (id: string, name: string) => {
		confirm({
			title: t('{{name}} arxivdan qaytarilsinmi?', { name }),
			body: t('Xodim yana roʻyxatda koʻrinadi va oʻchirilmaydi'),
			actionButton: t('Tiklash'),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			restoreMutation.mutate(
				{ id },
				{
					onSuccess: () => {
						refresh();
						toast.success(t('Xodim tiklandi'));
					},
					onError: (err) => handleApiError(err),
				},
			);
		});
	};

	const deleteStaff = (id: string, name: string) => {
		confirm({
			title: t('{{name}} butunlay oʻchirilsinmi?', { name }),
			body: t(
				'Bu amalni ortga qaytarib boʻlmaydi. Xodim guruhlarga biriktirilgan boʻlsa, avval ularni boshqa xodimga oʻtkazish kerak. Ish haqi tarixi va u yaratgan materiallar saqlanib qoladi',
			),
			actionButton: t('Butunlay oʻchirish'),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			deleteMutation.mutate(
				{ id },
				{
					onSuccess: () => {
						refresh();
						toast.success(t('Xodim butunlay oʻchirildi'));
					},
					onError: (err) => {
						// The teacher guard returns the blocking group names in meta;
						// handleApiError only surfaces `message`, so name them here.
						const groups = (err as any)?.response?.data?.meta?.groups;
						if (groups) {
							toast.error(
								`${t('Bu xodim hali guruhlarga biriktirilgan. Avval ularni boshqa xodimga oʻtkazing')}: ${groups}`,
							);
							return;
						}
						handleApiError(err);
					},
				},
			);
		});
	};

	return {
		archiveStaff,
		restoreStaff,
		deleteStaff,
		isPending:
			archiveMutation.isPending ||
			restoreMutation.isPending ||
			deleteMutation.isPending,
	};
};
