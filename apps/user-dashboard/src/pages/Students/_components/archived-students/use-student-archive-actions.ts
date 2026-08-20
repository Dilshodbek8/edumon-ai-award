import {
	handleApiError,
	useStudentUserControllerActivateStudent,
	useStudentUserControllerArchiveStudent,
	useStudentUserControllerDeleteStudent,
} from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { queryClient } from '@user-dashboard/main';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { ARCHIVE_RETENTION_DAYS } from './days-remaining';

/**
 * The three lifecycle actions for a student in this branch. Archiving is
 * reversible; deleting is not, and the backend refuses it unless the student
 * has been archived first.
 */
export const useStudentArchiveActions = () => {
	const confirm = useConfirm();
	const { t } = useTranslation();

	const archiveMutation = useStudentUserControllerArchiveStudent();
	const activateMutation = useStudentUserControllerActivateStudent();
	const deleteMutation = useStudentUserControllerDeleteStudent();

	// Both the active list and the archive read student data, so refresh both.
	const refresh = () => {
		queryClient.invalidateQueries({ queryKey: ['students'] });
		queryClient.invalidateQueries({ queryKey: ['archived-students'] });
	};

	const archiveStudent = (id: string, name: string) => {
		confirm({
			title: t('{{name}} arxivga koʻchirilsinmi?', { name }),
			body: t(
				'Talaba roʻyxatdan yashiriladi. Arxivdan qaytarish mumkin, lekin {{days}} kundan keyin butunlay oʻchiriladi',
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
						toast.success(t('Talaba arxivga koʻchirildi'));
					},
					onError: (err) => handleApiError(err),
				},
			);
		});
	};

	const restoreStudent = (id: string, name: string) => {
		confirm({
			title: t('{{name}} arxivdan qaytarilsinmi?', { name }),
			body: t('Talaba yana roʻyxatda koʻrinadi va oʻchirilmaydi'),
			actionButton: t('Tiklash'),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			activateMutation.mutate(
				{ id },
				{
					onSuccess: () => {
						refresh();
						toast.success(t('Talaba tiklandi'));
					},
					onError: (err) => handleApiError(err),
				},
			);
		});
	};

	const deleteStudent = (id: string, name: string) => {
		confirm({
			title: t('{{name}} butunlay oʻchirilsinmi?', { name }),
			// Deliberately explicit: this is irreversible, and it is scoped to
			// this branch only — the same person may study at another branch.
			body: t(
				'Bu amalni ortga qaytarib boʻlmaydi. Talabaning shu filialdagi guruhlari, davomati va uy vazifalari oʻchiriladi. Toʻlovlar tarixi saqlanib qoladi',
			),
			actionButton: t('Butunlay oʻchirish'),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			deleteMutation.mutate(
				{ id },
				{
					onSuccess: () => {
						refresh();
						toast.success(t('Talaba butunlay oʻchirildi'));
					},
					onError: (err) => handleApiError(err),
				},
			);
		});
	};

	return {
		archiveStudent,
		restoreStudent,
		deleteStudent,
		isPending:
			archiveMutation.isPending ||
			activateMutation.isPending ||
			deleteMutation.isPending,
	};
};
