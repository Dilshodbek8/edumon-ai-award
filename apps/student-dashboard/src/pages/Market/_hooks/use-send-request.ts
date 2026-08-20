import {
	CreateProductRequestDtoStatus,
	type ProductResponseDto,
	handleApiError,
	useProductRequestControllerCreate,
} from '@esm-front/shared';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { useQueryClient } from '@tanstack/react-query';
import { useRefetchStudentData } from '../../../hooks/use-student-data';
import { useStudentStore } from '../../../store/student-store';
import { checkStudentCoinBalance } from '../utils/main';

interface Props {
	readonly setLoadingProduct?: Dispatch<SetStateAction<string | null>>;
	readonly setConfetti: Dispatch<SetStateAction<boolean>>;
	readonly setShowMoreProductInfo?: Dispatch<SetStateAction<boolean>>;
}

export function useSendRequest(args: Props) {
	const { setLoadingProduct, setConfetti, setShowMoreProductInfo } = args;
	const { studentData } = useStudentStore();
	const createMutation = useProductRequestControllerCreate();
	const { t } = useTranslation();
	const queryClient = useQueryClient();
	const refetchStudentData = useRefetchStudentData();

	function handSendRequest(product: ProductResponseDto) {
		const hasStudentBalance = checkStudentCoinBalance({
			coin_cost: studentData?.coins!,
			productBalance: product.cost_coin,
		});

		if (hasStudentBalance) {
			setLoadingProduct?.(product.id);

			createMutation.mutate(
				{
					data: {
						branch_id: studentData?.active_branch_id!,
						product_id: product.id,
						student_id: studentData?.student_id!,
						status: CreateProductRequestDtoStatus.IN_PROCESS,
					},
				},
				{
					onSuccess: async () => {
						toast.success(t('Request successfully sent'));
						setConfetti(true);
						setTimeout(() => {
							setConfetti(false);
						}, 5000);
						setShowMoreProductInfo?.(false);
						queryClient.invalidateQueries({ queryKey: ['product-request'] });
						queryClient.invalidateQueries({ queryKey: ['product'] });
						await refetchStudentData();
					},
					onError: (error) => handleApiError(error),
					onSettled: () => {
						// Reset the loading state once the mutation is settled (success or error)
						setLoadingProduct?.(null);
					},
				},
			);
		} else {
			toast.warn(t('Talabada coinlar soni yetarli emas'));
		}
	}

	return { handSendRequest, isLoading: createMutation.isPending };
}
