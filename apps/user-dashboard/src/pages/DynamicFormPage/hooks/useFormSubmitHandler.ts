import {
	type CreateFormDto,
	handleApiError,
	useFileControllerUploadFile,
	useFormControllerCreateForm,
} from '@esm-front/shared';
import { DynamicFormTypeEnum } from '@esm-front/shared/enum';
import type {
	FormResponse,
	UploadedFileInfoProps,
} from '@esm-front/shared/types';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import useUserStore from '../../../store/useUserDataStore';
import type { formSchemaType } from '../schema';

export function useFormSubmit() {
	const { userData } = useUserStore();
	const { setValue, reset } = useFormContext();
	const { t } = useTranslation();
	const navigate = useNavigate();

	const postFileMutation = useFileControllerUploadFile();
	const postMutation = useFormControllerCreateForm();

	const onSubmit = (values: formSchemaType) => {
		if (values.file instanceof File) {
			postFileMutation.mutateAsync(
				{
					data: {
						org_id: userData?.active_org_id!,
						file: values?.file,
					},
				},
				{
					onSuccess: (data) => {
						toast.success(t('File uploaded successfully'));
						const typedRes = data as unknown as UploadedFileInfoProps;

						setValue('banner_img', typedRes?.id);
						const payload: CreateFormDto = {
							branch_id: userData?.active_branch_id as string,
							content: JSON.stringify([
								{
									dynamicFields: [],
								},
								{
									standardFields: {
										showCourseField: true,
										showCommentField: true,
									},
								},
							]),
							created_by_id: userData?.worker_id!,
							description: values.description || '',
							lead_section_id: values.lead_section_id,
							lead_source_id: values.lead_source_id,
							name: values.name,
							banner_img: typedRes?.id,
							type: DynamicFormTypeEnum.LEAD_CUSTOM,
							published: true,
						};

						// Post the dynamic form after the file upload
						submitForm(payload);
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			const payload: CreateFormDto = {
				branch_id: userData?.active_branch_id as string,
				content: JSON.stringify([
					{
						dynamicFields: [],
					},
					{
						standardFields: {
							showCourseField: true,
							showCommentField: true,
						},
					},
				]),
				created_by_id: userData?.worker_id!,
				description: values.description,
				lead_section_id: values.lead_section_id,
				lead_source_id: values.lead_source_id,
				name: values.name,
				banner_img: undefined,
				type: DynamicFormTypeEnum.LEAD_CUSTOM,
				published: true,
			};

			submitForm(payload);
		}
	};

	const submitForm = (payload: CreateFormDto) => {
		postMutation.mutate(
			{
				data: payload,
			},
			{
				onSuccess: (res) => {
					toast.success(t('Successfully created'));
					localStorage.removeItem('dynamic-form-dynamic-elements');
					reset();
					const typedRes = res as unknown as FormResponse;
					// Navigate to the form builder page
					navigate(`/dynamic-page-form/builder/${typedRes?.id}`);
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	return {
		onSubmit,
		isPending: postMutation.isPending || postFileMutation.isPending,
	};
}
