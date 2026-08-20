import { parseAsString, useQueryState } from 'nuqs';
import {
	type AutoCoinTypeEnum,
	useAutoCoinTypeControllerCreate,
	useAutoCoinTypeControllerUpdate,
} from '@esm-front/shared';
import { AxiosError } from 'axios';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import type { AutoCoinFormSchemaType } from '../schema';

interface SubmitFormProps {
	readonly close: (value: boolean) => void;
}

export function useSubmitAutoCoinTypeForm({ close }: SubmitFormProps) {
	const [id, setId] = useQueryState('id', parseAsString);
	const { t } = useTranslation();

	const createMutation = useAutoCoinTypeControllerCreate();
	const patchMutation = useAutoCoinTypeControllerUpdate();
	const form = useFormContext();

	function onSubmit(data: AutoCoinFormSchemaType) {
		const payload = {
			description_en: data?.description_en as string,
			description_ru: data?.description_ru as string,
			description_uz: data?.description_uz as string,
			name_en: data?.name_uz as string,
			name_ru: data?.name_ru as string,
			name_uz: data?.name_uz as string,
			type: data.type as AutoCoinTypeEnum,
		};

		if (id) {
			patchMutation.mutate(
				{
					id,
					data: payload,
				},
				{
					onSuccess: () => {
						queryClient.invalidateQueries({
							queryKey: ['auto-coin-types'],
						});
						toast.success(t('Muvaffaqiyatli yangilandi'));
						setId(null);
						close(false);
						form.reset();
					},
					onError: (err) => {
						if (err instanceof AxiosError) {
							toast.error(err?.response?.data?.message);
						}
					},
				},
			);
		} else {
			createMutation.mutate(
				{ data: payload },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['auto-coin-types'] });
						toast.success(t('Muvaffaqiyatli yaratildi'));
						close(false);
						form.reset();
					},
					onError: () => {
						toast.error('Xatolik yuzberdi');
						form.reset();
					},
				},
			);
		}
	}

	return {
		onSubmit,
	};
}
