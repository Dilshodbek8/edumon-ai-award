import {
	handleApiError,
	useDayOffsControllerCreate,
	useDayOffsControllerUpdate,
} from '@esm-front/shared';
import { queryClient } from '@user-dashboard/main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { parseAsString, useQueryState } from 'nuqs';
import type { dayOffFormSchemaType } from '../_schema';

interface DayOffsFormHandleProps {
	readonly close: Dispatch<SetStateAction<boolean>>;
}

export const useDayOffsFormHandle = ({ close }: DayOffsFormHandleProps) => {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const { reset } = useFormContext<dayOffFormSchemaType>();
	const [id, setId] = useQueryState('id', parseAsString);

	const patchMutation = useDayOffsControllerUpdate();
	const createMutation = useDayOffsControllerCreate();

	function onSubmit(data: dayOffFormSchemaType) {
		const payload = {
			description: data?.description,
			branch_id: data?.branch_id?.length
				? data?.branch_id!
				: [userData?.active_branch_id as string],
			from_date: data?.date?.from?.toISOString(),
			to_date: data?.date?.to?.toISOString(),
			is_salary_calculated_on_holidays:
				data?.is_salary_calculated_on_holidays ?? true,
		};
		if (id) {
			patchMutation.mutate(
				{ id: id, data: payload },
				{
					onSuccess: () => {
						reset();
						queryClient.invalidateQueries({ queryKey: ['dayoffs'] });
						close(false);
						toast.success(t('Muvaffaqiyatli yangilandi'));
						setId(null);
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			createMutation.mutate(
				{ data: payload },
				{
					onSuccess: () => {
						reset();
						queryClient.invalidateQueries({ queryKey: ['dayoffs'] });
						close(false);
						toast.success(t('Muvaffaqiyatli yaratildi'));
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	}

	return {
		onSubmit,
		isPending: createMutation.isPending || patchMutation.isPending,
	};
};
