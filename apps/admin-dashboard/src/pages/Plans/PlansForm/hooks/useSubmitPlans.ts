import {
	type CreatePlanDto,
	handleApiError,
	type UpdatePlanDto,
	useSubscriptionControllerCreatePlan,
	useSubscriptionControllerUpdatePlan,
} from '@esm-front/shared';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import type { CreatePlanSchemaType } from '../schema';

export function usePlansSubmit() {
	const [id, setId] = useQueryState('id', parseAsString);
	const { t } = useTranslation();
	const navigate = useNavigate();
	const createPlanMutation = useSubscriptionControllerCreatePlan();
	const updatePlanMutation = useSubscriptionControllerUpdatePlan();

	function onSubmit(values: CreatePlanSchemaType) {
		const payload = {
			...values,
			prices: values.prices?.map((price) => ({
				...(price.id && { id: price.id }),
				amount: +price.amount,
				currency_id: price.currency_id,
				interval: price.interval,
				interval_count: price.interval_count ?? 1,
			})),
			limits: values.limits?.map((limit) => ({
				...(limit.id && { id: limit.id }),
				limit: limit.limit,
				plan_usage_type_id: limit.plan_usage_type_id,
			})),
			description: values.description as string,
		};

		if (id) updateSubscriptionPlan(payload);
		else createSubscriptionPlan(payload);
	}

	function createSubscriptionPlan(payload: CreatePlanDto) {
		createPlanMutation.mutate(
			{ data: payload },
			{
				onSuccess: () => {
					navigate('/plans');
					toast.success(t('Muvaffaqiyatli yaratildi'));
				},
				onError: (err) => handleApiError(err),
			},
		);
	}

	function updateSubscriptionPlan(payload: UpdatePlanDto) {
		updatePlanMutation.mutate(
			{ id: id!, data: payload },
			{
				onSuccess: () => {
					navigate('/plans');
					toast.success(t('Muvaffaqiyatli yangilandi'));
					setId(null);
				},
				onError: (err) => handleApiError(err),
			},
		);
	}

	return {
		onSubmit,
		isPending: createPlanMutation.isPending || updatePlanMutation.isPending,
	};
}
