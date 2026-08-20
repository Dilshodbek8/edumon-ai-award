import {
	handleApiError,
	type StudentFinancialStatus,
	type StudentStatus,
	useFileControllerUploadFile,
	useStudentUserControllerUpdateStudent,
} from '@esm-front/shared';
import type {
	StudentType,
	UploadedFileInfoProps,
} from '@esm-front/shared/types';
import { queryClient } from '@user-dashboard/main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import type { FormSchemaType } from '../schema';

interface UsePatchStudentInformation {
	readonly defaultStudentValues: StudentType;
}

export function usePatchStudentInformation({
	defaultStudentValues,
}: UsePatchStudentInformation) {
	const { userData } = useUserStore();
	const params = useParams<{ id: string }>();
	const patchMutation = useStudentUserControllerUpdateStudent();
	const postFileMutation = useFileControllerUploadFile();
	const { t } = useTranslation();

	const removeFalseFieldsFromArr = (arr?: Array<any>) => {
		if (!arr) return [];

		return arr.filter((item) => {
			const { branch_id, ...restFields } = item;

			return Object.values(restFields).some((value) => value);
		});
	};

	const handleOnSubmit = async (data: FormSchemaType) => {
		if (data.student_photo instanceof File) {
			await postFileMutation.mutateAsync(
				{
					data: {
						org_id: userData?.active_org_id!,
						file: data?.student_photo,
					},
				},
				{
					onSuccess: (res) => {
						const typedRes = res as unknown as UploadedFileInfoProps;
						handleSubmission(typedRes?.id);
						toast.success(t('File uploaded successfully'));
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else if (typeof data?.student_photo === 'string') {
			handleSubmission(data?.student_photo as string);
		} else if (!data?.student_photo) {
			handleSubmission(null);
		}

		function handleSubmission(photoId: string | null) {
			const cleanedParents = removeFalseFieldsFromArr(data?.parent) || [];

			const payload = {
				first_name: data?.first_name,
				last_name: data?.last_name,
				phone_number: data?.phone_number,
				email: data?.email || undefined,
				photo: photoId as string,
				gender: data?.gender || undefined,
				birth_day: data?.birth_day ? data.birth_day.toISOString() : null,
				branch_id: userData?.active_branch_id as string,
				created_by_id: userData?.worker_id!,
				tagIds: data?.tagIds?.map((tag) => tag),
				parent: cleanedParents.length
					? cleanedParents.map((parentInfo) => ({
							...parentInfo,
							branch_id: userData?.active_branch_id,
						}))
					: [],
				status: defaultStudentValues?.status?.map(
					(value) => value,
				) as Array<StudentStatus>,
				financial_status: defaultStudentValues?.financial_status?.map(
					(value) => value,
				) as Array<StudentFinancialStatus>,
				dynamic_values: data?.dynamic_values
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
			};

			patchMutation.mutate(
				{
					// @ts-expect-error
					data: {
						...payload,
						photo: payload?.photo!,
					},
					id: params?.id!,
				},
				{
					onSuccess: () => {
						toast.success(t("Talaba muvaffaqiyatli o'zgartirildi"));
						queryClient.invalidateQueries({
							queryKey: ['student-user'],
						});
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	};

	return {
		handleOnSubmit,
		isPending: patchMutation.isPending || postFileMutation.isPending,
	};
}
