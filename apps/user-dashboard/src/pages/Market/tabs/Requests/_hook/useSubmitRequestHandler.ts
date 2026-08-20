import {
	handleApiError,
	useProductRequestControllerUpdate,
} from '@esm-front/shared';
import type { ProductRequestStatusEnum } from '@esm-front/shared/enum';
import type { UseFormReset } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import userDataStore from '../../../../../store/useUserDataStore';
import type { TUpdateRequestSchemaType } from '../components/details-view-modal';

export const useSubmitRequestHandler = (
	id: string,
	reset: UseFormReset<TUpdateRequestSchemaType>,
) => {
	const patchMutation = useProductRequestControllerUpdate();

	// Store
	const { userData } = userDataStore();

	const { t } = useTranslation();

	const handleOnSubmit = (values: TUpdateRequestSchemaType) => {
		if (!id) return;

		patchMutation.mutateAsync(
			{
				data: {
					note: values?.note as string,
					status: values.status as ProductRequestStatusEnum,
					updated_by: userData?.worker_id!,
				},
				id,
			},
			{
				onSuccess: () => {
					queryClient.invalidateQueries({ queryKey: ['product-request'] });
					toast.success(t('Muvaffaqiyatli yagilandi'));
					reset();
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	return { handleOnSubmit, isPending: patchMutation.isPending };
};
