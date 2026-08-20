import { useProductRequestControllerRemove } from '@esm-front/shared';
import { useQueryClient } from '@tanstack/react-query';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { useRefetchStudentData } from '../../../hooks/use-student-data';

export function useDeleteRequests({
	setLoadingRequest,
}: {
	setLoadingRequest: Dispatch<SetStateAction<string | null>>;
}) {
	const { t } = useTranslation();
	const deleteMutation = useProductRequestControllerRemove();
	const queryClient = useQueryClient();
	const refetchStudentData = useRefetchStudentData();

	const handleDeleteRequest = (id: string) => {
		setLoadingRequest(id);

		deleteMutation.mutateAsync(
			{ id },
			{
				onSuccess: async () => {
					toast.success(t('Request deleted successfully'));
					queryClient.invalidateQueries({ queryKey: ['product-request'] });
					await refetchStudentData();
				},
				onError: () => {
					toast.error(t('Request deleted fail'));
				},
				onSettled: () => {
					// Reset the loading state once the mutation is settled (success or error)
					setLoadingRequest(null);
				},
			},
		);
	};

	return { handleDeleteRequest, isPending: deleteMutation.isPending };
}
