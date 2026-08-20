import {
	handleApiError,
	useFileControllerUploadFile,
	useResourcesControllerCreate,
	useResourcesControllerUpdate,
} from '@esm-front/shared';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { ResourcesFormSchema } from '@esm-front/shared/schema';
import { useQueryClient } from '@tanstack/react-query';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { useResourceContext } from './resource-context';

interface Props {
	readonly setActions: SetPageActions;
}

interface ReturnValueType {
	isPending: boolean;
	onSubmitHandler: (values: ResourcesFormSchema) => Promise<void>;
}

export function useResourceFormHandler({ setActions }: Props): ReturnValueType {
	const {
		mutateAsync: createResourceMutation,
		isPending: createResourceMutationStatus,
	} = useResourcesControllerCreate();

	const {
		mutateAsync: updateResourceMutation,
		isPending: updateResourceStatus,
	} = useResourcesControllerUpdate();

	const { t } = useTranslation();
	const { userData, creatorType } = useResourceContext();
	const queryClient = useQueryClient();
	const { mutateAsync: uploadFileMutation, isPending: uploadFileStatus } =
		useFileControllerUploadFile();
	const [identifier, setIdentifier] = useQueryState('id', parseAsString);
	const { reset } = useFormContext<ResourcesFormSchema>();

	const onSubmitHandler = async (values: ResourcesFormSchema) => {
		if (creatorType !== 'ADMINISTRATION' && !userData?.active_org_id) {
			toast.error(t('Foydalanuvchi maʼlumotlari topilmadi'));
			return;
		}

		if (values.file_id instanceof File) {
			try {
				const res = await uploadFileMutation({
					data: {
						file: values.file_id,
						...(creatorType !== 'ADMINISTRATION' && {
							org_id: userData!.active_org_id,
						}),
					},
				});
				resourceActions((res as unknown as { id: string })?.id);
			} catch {
				toast.error(t('Faylni yuklashda xatolik. Fayl hajmi juda ham katta'));
				return;
			}
		} else {
			const fileId: string = values?.file_id as string;
			resourceActions(fileId);
		}

		function resourceActions(resourceFileId: string) {
			const payload = {
				author: values?.author,
				branch_ids: creatorType === 'ADMINISTRATION' ? [] : values?.branch_ids,
				file_id: resourceFileId,
				is_downloadable: values.is_downloadable,
				is_open_for_all: values?.is_open_for_all,
				name: values?.name,
				logo_id: values?.logo_id as string,
				make_ai_readable: values?.make_ai_readable,
				subject_id: values?.subject_id as string,
				...(creatorType !== 'ADMINISTRATION' && { org_id: userData!.active_org_id }),
				creator_type: creatorType,
			};

			if (identifier) {
				updateResourceMutation(
					{
						id: identifier,
						data: payload,
					},
					{
						onSuccess: () => {
							toast.success(t('Resurs muvaffaqiyatli yangilandi'));
							queryClient.invalidateQueries({ queryKey: ['resources'] });
							setActions({
								isOpen: false,
								type: 'create',
							});
							reset();
							setIdentifier(null);
						},
						onError: (err) => handleApiError(err),
					},
				);
			} else {
				createResourceMutation(
					{
						data: payload,
					},
					{
						onSuccess: () => {
							toast.success(t('Resurs muvaffaqiyatli yaratildi'));
							queryClient.invalidateQueries({ queryKey: ['resources'] });
							setActions({
								isOpen: false,
								type: 'create',
							});
							reset();
						},
						onError: (err) => handleApiError(err),
					},
				);
			}
		}
	};

	return {
		isPending:
			uploadFileStatus || createResourceMutationStatus || updateResourceStatus,
		onSubmitHandler,
	};
}
