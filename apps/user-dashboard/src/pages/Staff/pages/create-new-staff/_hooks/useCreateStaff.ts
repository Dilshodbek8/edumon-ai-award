import {
	type CreateStaffDto,
	handleApiError,
	useOrgStaffControllerCreateStaff,
} from '@esm-front/shared';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

export function useCreateStaff() {
	const { mutateAsync, isPending } = useOrgStaffControllerCreateStaff();
	const navigate = useNavigate();
	const { t } = useTranslation();

	function createNewStaff(payload: CreateStaffDto) {
		mutateAsync(
			{ data: payload },
			{
				onSuccess: () => {
					navigate('/staff');
					toast.success(t('Xodim muvaffaqiyatli yaratildi'));
				},
				onError: (err) => handleApiError(err),
			},
		);
	}

	return { createNewStaff, isPending };
}
