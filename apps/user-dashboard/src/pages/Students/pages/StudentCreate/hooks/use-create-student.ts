import {
	type CreateStudentDto,
	handleApiError,
	type ParentType,
	useFileControllerUploadFile,
	useStudentUserControllerCreateStudent,
} from '@esm-front/shared';
import type { UploadedFileInfoProps } from '@esm-front/shared/types';

import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import useUserStore from '../../../../../store/useUserDataStore';
import type { CreateStudentFormSchemaType } from '../schema';

export function useCreateStudent() {
	const postStudentMutation = useStudentUserControllerCreateStudent();
	const { userData } = useUserStore();
	const navigate = useNavigate();
	const postFileMutation = useFileControllerUploadFile();
	const { t } = useTranslation();

	async function handleOnSubmit(studentValues: CreateStudentFormSchemaType) {
		try {
			// Initialize photoId to use in the student creation payload
			let photoId = studentValues?.student_photo;

			// Upload file if photo is provided
			if (studentValues.file) {
				await postFileMutation.mutateAsync(
					{
						data: {
							org_id: userData?.active_org_id!,
							file: studentValues?.file,
						},
					},
					{
						onSuccess: (res) => {
							const typedRes = res as unknown as UploadedFileInfoProps;
							const fileId = typedRes?.id;
							photoId = fileId;
						},
					},
				);
			}

			// Create the student with the obtained file ID.
			// password/user_id/status/financial_status are intentionally NOT sent:
			// no form input sets them and the backend defaults them (initial
			// password = phone number). Cast needed until `yarn orval:generate`
			// is re-run against the updated CreateStudentDto (fields now optional).
			const studentPayload = {
				branch_id: userData?.active_branch_id as string,
				created_by_id: userData?.worker_id as string,
				email: studentValues?.email as string,
				first_name: studentValues?.first_name,
				gender: studentValues?.gender as number,
				last_name: studentValues?.last_name,
				parent: studentValues?.parent.map((parent) => ({
					...parent,
					branch_id: userData?.active_branch_id as string,
					user_id: userData?.worker_id as string,
					email: parent?.email as string,
					type: parent?.type as ParentType,
					phone_number: parent?.phone_number as string,
					first_name: parent?.first_name as string,
					last_name: parent?.last_name as string,
				})),
				phone_number: studentValues?.phone_number,
				photo: photoId as string,
				birth_day: studentValues?.birth_day
					? (new Date(studentValues?.birth_day).toISOString() as string)
					: (undefined as unknown as string),
				tagIds: studentValues?.tagIds?.map((value) => value) || [],
				coins: studentValues?.coins as number,
				is_active: studentValues.is_active as boolean,
				dynamic_values: studentValues?.dynamic_values
					?.filter((dv) => !!dv?.field_id)
					.map((dv) => ({
						field_id: dv.field_id as string,
						string_value: dv.string_value ?? undefined,
						number_value: dv.number_value ?? undefined,
						boolean_value: dv.boolean_value ?? undefined,
						date_value: dv.date_value
							? new Date(dv.date_value).toISOString()
							: undefined,
						options: dv.options ?? undefined,
					})),
			} as CreateStudentDto;

			// Perform student creation
			postStudentMutation.mutate(
				{
					data: studentPayload,
				},
				{
					onSuccess: () => {
						toast.success(t("Talaba muvaffaqiyatli qo'shildi"));
						navigate('/students');
					},
					onError: (err) => handleApiError(err),
				},
			);
		} catch (_error) {
			toast.error(t('Failed to upload file or create student'));
		}
	}

	return {
		handleOnSubmit,
		isLoading: postFileMutation.isPending || postStudentMutation.isPending,
	};
}
