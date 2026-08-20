import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	handleApiError,
	useSubscriptionControllerCreateSubscription,
	useSubscriptionControllerFindAllPlans,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	type OptionType,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { TPlanType } from '@esm-front/shared/types';
import { formatNumberWithSpace } from '@esm-front/shared/utils';
import { type Dispatch, type SetStateAction, useMemo, useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import type { OrgSubscriptionPlansFormSchema } from '../_schema';
interface Props {
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export function OrgSubscriptionsForm({ setOpen }: Props) {
	const form = useFormContext<OrgSubscriptionPlansFormSchema>();
	const createMutation = useSubscriptionControllerCreateSubscription();
	const { t } = useTranslation();
	const { data: plans, isLoading: isLoadingPlans } =
		useSubscriptionControllerFindAllPlans<Array<TPlanType>>();
	const params = useParams<{ id: string }>();
	const [resetKey, setResetKey] = useState<number>(0);
	const { handleSubmit, control, setValue } = form;

	const fields = useWatch({
		control,
	});

	const plansOptions = useCreateSelectOptions(plans!, {
		valueKey: 'id',
		labelKey: 'name',
	});

	const selectedPlan = useMemo(
		() => plans?.find((plan) => plan.id === fields.plan?.plan_id),
		[plans, fields.plan?.plan_id],
	);

	const selectedPlanOptions: OptionType[] = useMemo(() => {
		if (!selectedPlan) return [];
		return selectedPlan?.plan_prices?.map((price) => ({
			value: price.id!,
			label: `${formatNumberWithSpace(price.amount!)}`,
		}));
	}, [selectedPlan]);

	function onSubmit(values: OrgSubscriptionPlansFormSchema) {
		createMutation.mutate(
			{
				data: {
					organization_id: params.id!,
					plan_id: values.plan.plan_id,
					plan_price_id: values.plan.plan_price_id!,
				},
			},
			{
				onSuccess: () => {
					form.reset();
					setOpen(false);
					queryClient.invalidateQueries({
						queryKey: ['/subscription/organization'],
					});
					toast.success(t('Successfully created'));
				},
				onError: (err) => handleApiError(err),
			},
		);
	}

	return (
		<form
			className="flex h-full flex-col justify-around"
			onSubmit={handleSubmit(onSubmit)}
		>
			<div className="flex h-full flex-col gap-4 px-4">
				<FormField
					control={control}
					name="plan.plan_id"
					render={({ field }) => {
						return (
							<FormItem>
								<FormLabel isRequired>{t('Tarif')}</FormLabel>
								<FormControl>
									<ReactSelect
										{...field}
										onChange={(value) => {
											field.onChange(value);
											setResetKey((prev) => prev + 1);
											setValue('plan.plan_price_id', undefined);
										}}
										options={plansOptions}
										isLoading={isLoadingPlans}
										isSearchable={true}
										isClearable={true}
										placeholder={t('Tariflardan tanlang')}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						);
					}}
				/>

				<FormField
					control={control}
					name="plan.plan_price_id"
					render={({ field }) => {
						return (
							<FormItem>
								<FormLabel isRequired>{t('Tarif narxlari')}</FormLabel>
								<FormControl>
									<ReactSelect
										options={selectedPlanOptions}
										isLoading={isLoadingPlans}
										isSearchable={true}
										value={field?.value!}
										key={resetKey}
										onChange={(value) => field.onChange(value)}
										isDisabled={!fields.plan?.plan_id}
										isClearable={true}
										placeholder={t('Tarif narxlarini tanlang')}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						);
					}}
				/>
			</div>
			<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
				<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
					<CredenzaClose asChild>
						<Button
							type="button"
							variant="outline"
							className="w-full shadow-none hover:bg-background"
						>
							{t('Bekor qilish')}
						</Button>
					</CredenzaClose>
					<Button
						className="w-full"
						type="submit"
						loading={createMutation.isPending}
					>
						{t('Saqlash')}
					</Button>
				</div>
			</CredenzaFooter>
		</form>
	);
}
