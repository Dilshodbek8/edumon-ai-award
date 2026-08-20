import { handleApiError, useFormControllerUpdateOne } from '@esm-front/shared';
import { Button } from '@esm-front/shared-ui';
import type { FormResponse } from '@esm-front/shared/types';
import { DYNAMIC_FORM_SAVE_LOCAL_STORAGE_KEY } from '@esm-front/shared/variables';
import { SaveIcon } from 'lucide-react';
import {
	type Dispatch,
	type SetStateAction,
	useCallback,
	useMemo,
} from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../../main';
import useUserStore from '../../../../../../store/useUserDataStore';
import useDesigner from '../../_hooks/useDesigner';

interface Props {
	readonly setConfirmModalOpen?: Dispatch<SetStateAction<boolean>>;
	readonly isDirty: boolean;
	readonly form: FormResponse;
}

export default function Save({ isDirty, form, setConfirmModalOpen }: Props) {
	const { elements } = useDesigner();
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const { mutateAsync, isPending } = useFormControllerUpdateOne();

	const parsedContent = useMemo(
		() => JSON.parse(form.content as string),
		[form.content],
	);

	const standardFields = useMemo(
		() => parsedContent[1].standardFields,
		[parsedContent],
	);

	const updateFormContent = useCallback(() => {
		const payload = {
			lead_section_id: form?.lead_section_id,
			created_by_id: userData?.worker_id!,
			type: form?.type,
			branch_id: form?.branch_id,
			name: form?.name,
			description: form?.description,
			lead_source_id: form?.lead_source_id,
			published: false,
			content: JSON.stringify([
				{ dynamicFields: elements, formValues: {} },
				{
					standardFields: {
						...standardFields,
					},
				},
			]),
		};
		mutateAsync(
			{
				id: form?.id,
				data: payload,
			},
			{
				onSuccess: () => {
					toast.success(t('Shakl saqlandi'));
					setConfirmModalOpen?.(false);
					queryClient.invalidateQueries({ queryKey: ['builder'] });
					localStorage.setItem(
						DYNAMIC_FORM_SAVE_LOCAL_STORAGE_KEY,
						JSON.stringify(elements),
					);
				},

				onError: (err) => handleApiError(err),
			},
		);
	}, [elements]);

	return (
		<Button
			onClick={updateFormContent}
			variant="outline"
			type="button"
			size="md"
			aria-label="Saqlash"
			disabled={!isDirty}
			loading={isPending}
			icon={<SaveIcon className="h-4 w-4" />}
		>
			{t('Saqlash')}
		</Button>
	);
}
