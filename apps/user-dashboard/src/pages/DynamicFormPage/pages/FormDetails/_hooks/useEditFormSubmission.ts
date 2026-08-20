import {
	handleApiError,
	useFileControllerUploadFile,
	useFormControllerUpdateOne,
} from '@esm-front/shared';
import { DynamicFormTypeEnum } from '@esm-front/shared/enum';
import type { SetPageActions } from '@esm-front/shared/interface';
import type {
	FormResponse,
	FormSubmissionType,
	UploadedFileInfoProps,
} from '@esm-front/shared/types';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import useUserStore from '../../../../../store/useUserDataStore';
import type { FormEditInfoType } from '../_components/EditFormInfo/_schema';

interface Props {
	readonly result: FormResponse | undefined;
	readonly setOpen: SetPageActions;
}

export function useEditFormSubmission({ result, setOpen }: Props) {
	const { userData } = useUserStore();
	const { t } = useTranslation();

	const { mutateAsync, isPending } = useFormControllerUpdateOne();
	const postFileMutation = useFileControllerUploadFile();

	const form = useFormContext<FormEditInfoType>();

	const { reset } = form;

	function handleOnSubmit(
		values: FormEditInfoType,
		submissionType: FormSubmissionType = 'auto',
	) {
		if (values.file) {
			if (typeof values.file === 'object') {
				postFileMutation.mutate(
					{
						data: {
							org_id: userData?.active_org_id!,
							file: values?.file,
						},
					},
					{
						onSuccess: (res) => {
							const typedRes = res as unknown as UploadedFileInfoProps;
							toast.success(t('Fayl muvaffaqiyatli yuklandi'));
							const file_id = typedRes.id;
							formUpdate(file_id);
						},
						onError: (err) => handleApiError(err),
					},
				);
			} else if (typeof values.file === 'string') {
				formUpdate(values.file);
			}
		} else {
			formUpdate(null);
		}

		function formUpdate(file_id: string | null) {
			const payload = {
				banner_img: file_id!,
				created_by_id: userData?.worker_id!,
				type: DynamicFormTypeEnum.LEAD_CUSTOM,
				branch_id: userData?.active_branch_id as string,
				name: values?.name,
				description: values?.description,
				lead_section_id: result?.lead_section_id!,
				lead_source_id: result?.lead_source_id!,
				published: result?.published!,
				content: result?.content as string,
			};
			mutateAsync(
				{
					id: result?.id!,
					data: payload,
				},
				{
					onSuccess: () => {
						toast.success(t('Shakl muvaffaqiyatli yangilandi'));
						queryClient.invalidateQueries({ queryKey: ['builder'] });

						if (submissionType === 'auto') {
							setOpen({
								isOpen: false,
								type: 'update',
							});
						}
						reset();
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	}

	const pendingState = isPending || postFileMutation.isPending;

	return { handleOnSubmit, isPending: pendingState };
}
