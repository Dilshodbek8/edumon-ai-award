import { parseAsString, useQueryState } from 'nuqs';
import {
	type GetProductByFilterDto,
	handleApiError,
	useFileControllerUploadFile,
	useProductControllerCreate,
	useProductControllerUpdate,
} from '@esm-front/shared';
import type { APIResponse } from '@esm-front/shared/types';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type {
	ProductType,
	UploadedFileInfoProps,
} from '@esm-front/shared/types';
import type { UseMutateAsyncFunction } from '@tanstack/react-query';
import type { Dispatch, SetStateAction } from 'react';
import type { UseFormReset } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import useUserStore from '../../../../../store/useUserDataStore';
import type { FormSchemaType } from '../schema';

interface Props {
	readonly setActions: Dispatch<SetStateAction<PageActionsProps>>;
	readonly reset: UseFormReset<FormSchemaType>;
	readonly fetchProducts: UseMutateAsyncFunction<
		unknown,
		APIResponse<ProductType>,
		{
			data: GetProductByFilterDto;
		},
		unknown
	>;
}

export const useProductFormHandler = ({
	setActions,
	fetchProducts,
	reset,
}: Props) => {
	const [productId, setProductId] = useQueryState('id', parseAsString);
	const { t } = useTranslation();
	const { userData } = useUserStore();

	// Mutations
	const postFileMutation = useFileControllerUploadFile();
	const patchMutation = useProductControllerUpdate({
		mutation: {
			onSuccess: () => {
				toast.success(t("Muvaffaqiyatli o'zgartirildi"));
				setActions({ isOpen: false, type: 'update' });
				reset();
				fetchProducts({
					data: {
						branch_ids: [userData?.active_branch_id as string],
					},
				});
				setProductId(null);
			},
			onError: (err) => handleApiError(err),
		},
	});

	const createMutation = useProductControllerCreate({
		mutation: {
			onSuccess: (res) => {
				const typedRes = res as unknown as ProductType;
				if (typedRes?.branches.includes(userData?.active_branch_id as string)) {
					setActions({ isOpen: false, type: 'create' });
					reset();
					fetchProducts({
						data: {
							branch_ids: [userData?.active_branch_id as string],
						},
					});
				}
				toast.success(t('Muvaffaqiyatli yaratildi'));
				setActions({ isOpen: false, type: 'create' });
				reset();
			},
			onError: (err) => handleApiError(err),
		},
	});

	const isEdit = productId;

	const isPending =
		createMutation.isPending ||
		patchMutation.isPending ||
		postFileMutation.isPending;

	const onSubmit = (data: FormSchemaType) => {
		// Check logo field
		if (data?.logo instanceof File) {
			postFileMutation.mutate(
				{
					data: {
						file: data?.logo,
						org_id: userData?.active_org_id!,
					},
				},
				{
					onSuccess: (res) => {
						const typedRes = res as unknown as UploadedFileInfoProps;
						handleFormSubmission(typedRes?.id);
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			handleFormSubmission(data?.logo);
		}

		// Submit Form Handler
		function handleFormSubmission(file_id: string) {
			const payload = {
				branches: data?.branches?.length
					? data?.branches
					: [userData?.active_branch_id as string],
				cost_coin: data?.price,
				description: data?.description,
				image_id: file_id,
				title: data?.title,
			};

			// Update Product Action
			if (isEdit) {
				patchMutation.mutate({
					id: isEdit,
					data: payload,
				});
			} else {
				// Create Product Action
				createMutation.mutate({ data: payload });
			}
		}
	};

	return {
		onSubmit,
		isPending,
	};
};
