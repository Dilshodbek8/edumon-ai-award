import { parseAsString, useQueryState } from 'nuqs';
import {
	handleApiError,
	type LanguageCode,
	useLanguageControllerCreate,
	useLanguageControllerUpdate,
} from '@esm-front/shared';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import type { LanguageFormSchemaType } from '../schema';

interface OnSubmitProps {
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
}

export function useOnSubmit({ setOpen }: OnSubmitProps) {
	const { t } = useTranslation();
	const { reset } = useFormContext<LanguageFormSchemaType>();

	const createMutation = useLanguageControllerCreate();
	const updateMutation = useLanguageControllerUpdate();

	const [code, setCode] = useQueryState('code', parseAsString);

	function onSubmit(values: LanguageFormSchemaType) {
		const payload = {
			code: values.code.toLowerCase() as LanguageCode,
			name_uz: values.name_uz,
			name_ru: values.name_ru,
			name_en: values.name_en,
		};

		if (code) {
			// Update existing language
			updateMutation.mutate(
				{
					code,
					data: {
						name_uz: payload.name_uz,
						name_ru: payload.name_ru,
						name_en: payload.name_en,
					},
				},
				{
					onSuccess: () => {
						queryClient.invalidateQueries({
							queryKey: ['/api/vocabulary/languages'],
							exact: false,
						});
						queryClient.refetchQueries({
							queryKey: ['/api/vocabulary/languages'],
							exact: false,
						});
						toast.success(t('Til muvaffaqiyatli yangilandi'));
						reset({}, { keepValues: true });
						setCode(null);
						setOpen(false);
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			// Create new language
			createMutation.mutate(
				{ data: payload },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({
							queryKey: ['/api/vocabulary/languages'],
							exact: false,
						});
						queryClient.refetchQueries({
							queryKey: ['/api/vocabulary/languages'],
							exact: false,
						});
						toast.success(t("Til muvaffaqiyatli qo'shildi"));
						reset();
						setOpen(false);
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	}

	return {
		onSubmit,
		isPending: updateMutation.isPending || createMutation.isPending,
	};
}
