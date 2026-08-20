import {
	handleApiError,
	type UpdateStaffDto,
	useOrgStaffControllerUpdateStaff,
} from '@esm-front/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';

export function useUpdateStaff() {
	const { mutateAsync, isPending } = useOrgStaffControllerUpdateStaff();
	const { id } = useParams<{ id: string }>() as { id: string };
	const { t } = useTranslation();
	const queryClient = useQueryClient();

	function updateStaff(payload: UpdateStaffDto) {
		return mutateAsync(
			{ id: id!, data: payload },
			{
				onSuccess: () => {
					queryClient.invalidateQueries({
						queryKey: ['org-staff'],
					});
					toast.success(t('Xodim muvaffaqiyatli yangilandi'));
				},
				onError: (err) => handleApiError(err),
			},
		);
	}

	return { updateStaff, isPending };
}
