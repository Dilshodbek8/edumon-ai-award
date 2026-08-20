import {
	useCityControllerCreate,
	useCityControllerUpdate,
} from '@esm-front/shared';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../main';
import type { CityFormSchemaType } from '../schema';

interface SubmitCityFormProps {
	close: (value: boolean) => void;
}

export function useSubmitCityForm({ close }: SubmitCityFormProps) {
	const [idParam, setIdParam] = useQueryState('id', parseAsString);
	const id = Number(idParam);
	const form = useFormContext<CityFormSchemaType>();

	const patchSingleCityApi = useCityControllerUpdate();
	const createMutation = useCityControllerCreate();
	const { t } = useTranslation();

	function onSubmit(data: CityFormSchemaType) {
		const payload = {
			...data,
			country_id: Number(data.country_id),
		};
		if (id) {
			patchSingleCityApi.mutate(
				{ id: id.toString(), data: payload },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['catalog/city'] });
						toast.success(t('Muvaffaqiyatli yangilandi'));
						setIdParam(null);
						close(false);
						form.reset();
					},
					onError: () => {
						toast.error(t('Yangilashda xatolik'));
					},
				},
			);
		} else {
			createMutation.mutate(
				{
					data: payload,
				},
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['catalog/city'] });
						toast.success(t('Muvaffaqiyatli yaratildi'));
						close(false);
						form.reset();
					},
					onError: () => {
						toast.error(t('Yaratishda xatolik'));
					},
				},
			);
		}
	}

	return {
		onSubmit,
	};
}
