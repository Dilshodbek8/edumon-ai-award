import {
	handleApiError,
	useCourseControllerCreate,
	useCourseControllerUpdate,
	useFileControllerUploadFile,
} from '@esm-front/shared';
import { CourseTypeEnum } from '@esm-front/shared/enum';
import type {
	FormSubmissionType,
	TCourse,
	UploadedFileInfoProps,
} from '@esm-front/shared/types';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../main';
import useUserStore from '../../../../store/useUserDataStore';
import { parseAsString, useQueryState } from 'nuqs';
import type { courseFormSchemaType } from '../schema';

interface OnSubmitProps {
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
}

export function useOnSubmit({ setOpen }: OnSubmitProps) {
	const { t } = useTranslation();
	const { reset } = useFormContext<courseFormSchemaType>();
	const navigate = useNavigate();

	/** Mutations */
	const postMutation = useCourseControllerCreate();
	const patchMutation = useCourseControllerUpdate();
	const postFileMutation = useFileControllerUploadFile();

	/** Query */
	const [id, setId] = useQueryState('id', parseAsString);

	const { userData } = useUserStore();

	function onSubmit(
		values: courseFormSchemaType,
		submissionType: FormSubmissionType = 'auto',
	) {
		if (!userData?.active_org_id || !userData?.active_branch_id) return;

		if (values?.logo) {
			if (typeof values.logo === 'object') {
				// Upload the file first
				postFileMutation.mutate(
					{
						data: {
							org_id: userData.active_org_id,
							file: values?.logo,
						},
					},
					{
						onSuccess: (res) => {
							const typedRes = res as unknown as UploadedFileInfoProps;
							toast.success(t('Fayl muvaffaqiyatli yuklandi'));
							handleFormSubmission(typedRes?.id);
						},
						onError: (err) => handleApiError(err),
					},
				);
			} else if (typeof values?.logo === 'string') {
				// This check for update course phase
				handleFormSubmission(values?.logo);
			}
		} else {
			handleFormSubmission(null);
		}

		function handleFormSubmission(fileId: string | null) {
			// Create submission payload :)
			const payload = {
				description: values?.description ?? '',
				branches: values?.branches?.length
					? values?.branches
					: [userData!.active_branch_id],
				code: values?.code,
				cost: +values?.cost,
				course_duration: +values?.course_duration,
				course_type: CourseTypeEnum.OFFLINE,
				lesson_duration: +values?.lesson_duration,
				students_marked_for_activeness: true,
				students_marked_for_practice: true,
				logo: fileId ?? undefined,
				name: values?.name,
				main_course_id: values?.main_course_id,
				subject_id: values?.subject_id,
			};

			if (id) {
				patchMutation.mutate(
					{
						data: payload,
						id,
					},
					{
						onSuccess: () => {
							toast.success(t("Muvaffaqiyatli o'zgartirildi"));
							reset({}, { keepValues: true });
							setId(null);
							if (submissionType === 'auto') setOpen(false);
						},
						onError: (res) => handleApiError(res),
					},
				);
			} else {
				postMutation.mutate(
					{ data: payload },
					{
						onSuccess: (res) => {
							const typedRes = res as unknown as TCourse;
							queryClient.invalidateQueries({
								queryKey: ['course'],
							});
							navigate(`/learning-hub/courses/${typedRes?.id}`);
							toast.success(t('Muvaffaqiyatli yaratildi'));
							reset();
							if (submissionType === 'auto') setOpen(false);
						},
						onError: (res) => handleApiError(res),
					},
				);
			}
		}
	}

	return {
		onSubmit,
		isPending:
			patchMutation.isPending ||
			postMutation.isPending ||
			postFileMutation.isPending,
	};
}
