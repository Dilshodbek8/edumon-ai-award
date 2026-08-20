import {
	handleApiError,
	useAdministrationControllerCreateOrganization,
	useAdministrationControllerUpdateOrganizationById,
	useFileControllerUploadFile,
} from '@esm-front/shared';
import type { UploadedFileInfoProps } from '@esm-front/shared/types';
import { AxiosError } from 'axios';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../../main';
import useUserStore from '../../../store/useUserDataStore';
import type { OrganizationFormSchemaType } from '../schema';

interface IUseSubmitOrganizationHandler {
	readonly close: (value: boolean) => void;
}

export default function useSubmitOrganizationHandler({
	close,
}: IUseSubmitOrganizationHandler) {
	// Hooks
	const { t } = useTranslation();
	const { reset } = useFormContext<OrganizationFormSchemaType>();
	const [id, setId] = useQueryState('id', parseAsString);

	// Store
	const { userData } = useUserStore();

	// Mutations
	const postFileMutation = useFileControllerUploadFile();
	const patchMutation = useAdministrationControllerUpdateOrganizationById();
	const createMutation = useAdministrationControllerCreateOrganization();

	// Derived state
	const isPending =
		patchMutation.isPending ||
		postFileMutation.isPending ||
		createMutation.isPending;
	const organizationId = id;

	const handleSuccess = () => {
		queryClient.invalidateQueries({ queryKey: ['administration/organization'] });
		toast.success(
			t(
				organizationId
					? t('Muvaffaqiyatli yangilandi')
					: t('Muvaffaqiyatli yaratildi'),
			),
		);
		close(false);
		if (organizationId) {
			setId(null);
		}
		reset();
	};

	const handleError = (err: unknown) => handleApiError(err);

	const handleFormSubmission = (
		data: OrganizationFormSchemaType,
		fileId: string | null,
	) => {
		const address =
			data.address &&
			(data.address.city_id ||
				data.address.district_id ||
				data.address.country_id ||
				data.address.street ||
				data.address.house_number ||
				data?.address?.id ||
				data.address.latitude)
				? {
						city_id: data.address.city_id ? +data.address.city_id : undefined,
						district_id: data.address.district_id
							? +data.address.district_id
							: undefined,
						country_id: data.address.country_id
							? +data.address.country_id
							: undefined,
						street: data.address.street || undefined,
						house_number: data.address.house_number || undefined,
						latitude: data.address.latitude || undefined,
						longitude: data.address.longitude || undefined,
						id: data?.address?.id,
					}
				: undefined;

		const payload = {
			id: organizationId,
			data: {
				...(address && { address }),
				branch_name: data.branch_name || undefined,
				business_owner: {
					first_name: data.business_owner.first_name,
					last_name: data.business_owner.last_name,
					phone_number: data.business_owner.phone_number,
					id: data?.business_owner?.id,
				},
				logo: fileId || undefined,
				name: data.name,
				phone_number: data.phone_number,
			},
		};

		try {
			const mutationOptions = {
				onSuccess: handleSuccess,
				onError: handleError,
			};

			if (organizationId) {
				patchMutation.mutateAsync(
					/**
					 * Type Error: Incompatible types for `UpdateOrganizationDto`.
					 *
					 * The `business_owner` property is missing the required field `virtual_role_id`.
					 *
					 * Expected type: `UpdateBusinessOwnerDto`
					 * Received type: `{ first_name: string; last_name: string; phone_number: string; id?: string }`
					 *
					 * Declared at: query-hooks-esm.ts(174, 3)
					 *
					 * Temporarily suppressed using `@ts-expect-error` until the type definition is updated.
					 */
					// @ts-expect-error
					{ id: organizationId, data: payload.data },
					mutationOptions,
				);
			} else {
				// @ts-expect-error
				createMutation.mutateAsync({ data: payload.data }, mutationOptions);
			}
		} catch (error) {
			handleError(error);
		}
	};
	const onSubmit = async (data: OrganizationFormSchemaType) => {
		try {
			if (data?.logo instanceof File) {
				const res = await postFileMutation.mutateAsync({
					data: {
						org_id: userData?.active_org_id!,
						file: data.logo,
					},
				});
				const typedRes = res as unknown as UploadedFileInfoProps;
				const fileId = typedRes?.id;

				toast.success(t('Fayl muvaffaqiyatli yuklandi'));
				handleFormSubmission(data, fileId);
			} else if (typeof data?.logo === 'string') {
				handleFormSubmission(data, data.logo);
			} else {
				handleFormSubmission(data, null);
			}
		} catch (error) {
			if (error instanceof Error && !(error instanceof AxiosError)) {
				toast.warn(t("Fileni yuklashda xatolik bo'ldi!"));
			}
		}
	};

	return {
		onSubmit,
		isPending,
	};
}
