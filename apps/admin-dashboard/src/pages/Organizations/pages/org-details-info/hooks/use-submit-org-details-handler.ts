import {
	type CreateAddressDto,
	handleApiError,
	useAdministrationControllerUpdateOrganizationById,
	useFileControllerUploadFile,
} from '@esm-front/shared';
import type { UploadedFileInfoProps } from '@esm-front/shared/types';
import { AxiosError } from 'axios';
import { useCallback } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import useUserStore from '../../../../../store/useUserDataStore';
import type { OrganizationFormSchemaType } from '../_schema';

export default function useSubmitOrgDetailsHandler() {
	const params = useParams<{ id: string }>();
	const { t } = useTranslation();
	const { reset } = useFormContext<OrganizationFormSchemaType>();
	const [, setId] = useQueryState('id', parseAsString);

	// Store
	const { userData } = useUserStore();

	// Mutations
	const postFileMutation = useFileControllerUploadFile();
	const patchMutation = useAdministrationControllerUpdateOrganizationById();

	// Derived state
	const isPending = patchMutation.isPending || postFileMutation.isPending;
	const organizationId = params?.id;

	const handleSuccess = () => {
		queryClient.invalidateQueries({ queryKey: ['administration/organization'] });
		toast.success(
			t(
				organizationId
					? t('Muvaffaqiyatli yangilandi')
					: t('Muvaffaqiyatli yaratildi'),
			),
		);
		if (organizationId) {
			setId(null);
		}
		reset();
	};

	const handleError = useCallback((error: unknown) => {
		handleApiError(error);
	}, []);

	const handleFormSubmission = useCallback(
		(data: OrganizationFormSchemaType, fileId: string | null) => {
			const payload = {
				business_owner: {
					id: data?.business_owner?.id as string,
					first_name: data.business_owner.first_name,
					last_name: data.business_owner.last_name,
					phone_number: data.business_owner.phone_number,
					photo: data.business_owner.photoURL as string,
					isBusinessOwner: data?.business_owner.isBusinessOwner,
				},
				logo: fileId as string,
				name: data.name,
				phone_number: data.phone_number,
				address: data?.address as CreateAddressDto,
				branch_name: data?.branch_name as string,
			};

			try {
				const mutationOptions = {
					onSuccess: handleSuccess,
					onError: handleError,
				};

				patchMutation.mutateAsync(
					{
						id: organizationId!,
						data: {
							...payload,
							business_owner: {
								...payload.business_owner,
								virtual_role_id: userData?.worker_id!,
							},
						},
					},
					mutationOptions,
				);
			} catch (error) {
				handleError(error);
			}
		},
		[organizationId, patchMutation, handleSuccess, handleError],
	);

	const onSubmit = useCallback(
		async (data: OrganizationFormSchemaType) => {
			try {
				if (data?.logo instanceof File) {
					const res = await postFileMutation.mutateAsync({
						data: {
							org_id: userData?.active_org_id,
							file: data?.logo,
						},
					});
					const typedRes = res as unknown as UploadedFileInfoProps;
					const fileId = typedRes?.id;
					toast.success(t('Fayl muvaffaqiyatli yuklandi'));
					await handleFormSubmission(data, fileId);
				} else if (typeof data?.logo === 'string') {
					await handleFormSubmission(data, data.logo);
				} else {
					await handleFormSubmission(data, null);
				}
			} catch (error) {
				if (error instanceof Error && !(error instanceof AxiosError)) {
					toast.warn(t("Fileni yuklashda xatolik bo'ldi!"));
				}
			}
		},
		[handleFormSubmission, postFileMutation, t, userData?.active_org_id],
	);

	return {
		onSubmit,
		isPending,
	};
}
