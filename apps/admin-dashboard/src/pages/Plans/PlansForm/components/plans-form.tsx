import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useCreateSelectOptions } from '@esm-front/shared/hooks';

import { usePlanFeatureControllerFindAll } from '@esm-front/shared';
import {
	Button,
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
	Switch,
	Textarea,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import { ExtendedBillingInterval } from '@esm-front/shared/enum';
import type { TPlanFeatures, TPlanType } from '@esm-front/shared/types';
import { PlusCircleIcon, Trash2Icon } from 'lucide-react';
import { type FC, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import { usePlansSubmit } from '../hooks/useSubmitPlans';
import { type CreatePlanSchemaType, createPlanSchema } from '../schema';
import { PlanLimit } from './plan-limit';
import { PlanPrice } from './plan-price';

interface Props {
	readonly plan: TPlanType;
}

export const PlansForm: FC<Props> = ({ plan }) => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const [id, setId] = useQueryState('id', parseAsString);

	const { data: planFeatures, isLoading } =
		usePlanFeatureControllerFindAll<Array<TPlanFeatures>>();

	// Form setup
	const form = useForm<CreatePlanSchemaType>({
		resolver: zodResolver(createPlanSchema(t)),
		mode: 'onChange',
		defaultValues: {
			name: undefined,
			description: undefined,
			features: undefined,
			isPopular: false,
			isPublic: false,
			prices: [
				{
					amount: undefined,
					currency_id: undefined,
					interval: undefined,
					interval_count: 1,
				},
			],
			limits: [
				{
					limit: undefined,
					plan_usage_type_id: undefined,
				},
			],
		},
	});

	useEffect(() => {
		if (plan) {
			form.reset({
				name: plan.name,
				description: plan.description,
				isPopular: plan.isPopular,
				isPublic: plan.isPublic,
				features: plan.plan_features?.map((feature) => feature.id),
				prices: plan.plan_prices?.map((price) => ({
					id: price.id,
					amount: price.amount,
					currency_id: price.currency_id,
					interval: price.interval as ExtendedBillingInterval,
					interval_count: price.interval_count ?? 1,
				})),
				limits: plan.plan_limits?.map((limit) => ({
					id: limit.id,
					limit: limit.limit,
					plan_usage_type_id: limit.plan_usage_type_id,
				})),
			});
		}
	}, [plan]);

	const {
		control,
		handleSubmit,
		formState: { isDirty, isValid },
	} = form;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			navigate('/plans');
			form.reset();
		},
	});

	const {
		fields: priceFields,
		append: appendPrice,
		remove: removePrice,
	} = useFieldArray({
		control,
		name: 'prices',
	});

	const {
		fields: limitFields,
		append: appendLimit,
		remove: removeLimit,
	} = useFieldArray({
		control,
		name: 'limits',
	});

	const planFeatureOptions = useCreateSelectOptions(planFeatures, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	const { isPending, onSubmit } = usePlansSubmit();

	return (
		<div className="w-full">
			<Form {...form}>
				<form onSubmit={handleSubmit(onSubmit)}>
					<div className="flex w-full flex-col gap-2 p-4">
						<div className="flex flex-col gap-2">
							<h2 className="font-medium lg:text-xl text-lg">
								{id
									? t('Tarifni tahrirlash')
									: t("Ushbu bo'limda yangi tarif qo'shishingiz mumkun")}
							</h2>
							<p className="text-muted-foreground text-sm">
								{id
									? t('Obunalaringiz uchun rejani yangilang')
									: t('Obunalaringiz uchun yangi reja yarating')}
							</p>
						</div>
						<FormInput
							control={control}
							name="name"
							label={t('Tarif nomi')}
							placeholder={t('Tarif nomini kiriting')}
							isRequired={true}
						/>

						<FormField
							control={form.control}
							name="isPopular"
							render={({ field }) => (
								<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
									<div className="space-y-0.5">
										<FormLabel>{t('Mashhur reja')}</FormLabel>
										<FormDescription>
											{t('Bu rejani koʻpchilik tanlagan reja sifatida belgilang')}
										</FormDescription>
									</div>
									<FormControl>
										<Switch checked={field.value} onCheckedChange={field.onChange} />
									</FormControl>
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="isPublic"
							render={({ field }) => (
								<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
									<div className="space-y-0.5">
										<FormLabel>{t('Ommaviy reja')}</FormLabel>
										<FormDescription>
											{t('Bu rejani barcha foydalanuvchilar uchun koʻrinadigan qiling')}
										</FormDescription>
									</div>
									<FormControl>
										<Switch checked={field.value} onCheckedChange={field.onChange} />
									</FormControl>
								</FormItem>
							)}
						/>

						<FormField
							control={control}
							name="description"
							render={({ field }) => (
								<FormItem className="col-span-2 space-y-1">
									<FormLabel>{t('Tarif haqida')}</FormLabel>
									<FormControl>
										<Textarea
											{...field}
											value={field.value ?? ''}
											name="description"
											placeholder={t('Tarif haqida izohlaringizni kiriting')}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={control}
							name="features"
							render={({ field }) => (
								<FormItem className="col-span-2">
									<FormLabel isRequired>{t('Tarif imkoniyatlari')}</FormLabel>
									<FormControl>
										<ReactSelect
											{...field}
											options={planFeatureOptions}
											isLoading={isLoading}
											isMulti
											isClearable
											isSearchable
											placeholder={t('Xususiyatlarni tanlang')}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<div className="mt-3 flex flex-col">
							<h1 className="font-medium md:text-xl text-lg">
								{t('Tarif cheklovlari va narxlari')}
							</h1>
							<p className="font-normal text-muted-foreground text-sm">
								{t("Istalgan miqdorda cheklovlar va narxlarni qo'shishingiz mumkin")}
							</p>
						</div>

						{/* limits */}
						<div className="relative rounded-md border border-primary bg-veil p-4 dark:bg-background">
							{limitFields.map((field, index) => {
								return (
									<div key={field.id} className="flex flex-col gap-2">
										<PlanLimit index={index} />
										<Button
											variant="destructive"
											type="button"
											size="md"
											className="self-end"
											icon={<Trash2Icon className="size-4" />}
											disabled={index === 0}
											onClick={() => removeLimit(index)}
										>
											{t('Cheklovni olib tashlash')}
										</Button>
									</div>
								);
							})}
							<Button
								variant="outline"
								type="button"
								size="md"
								className="self-end"
								icon={<PlusCircleIcon className="size-4" />}
								onClick={() => appendLimit({ limit: 0, plan_usage_type_id: '' })}
							>
								{t('Yangi cheklovni kiritish')}
							</Button>
						</div>

						<div className="relative rounded-md border border-primary bg-veil p-4 dark:bg-background">
							{priceFields.map((field, index) => {
								return (
									<div key={field.id} className="flex flex-col gap-2">
										<PlanPrice index={index} />
										<Button
											variant="destructive"
											type="button"
											size="md"
											className="self-end"
											icon={<Trash2Icon className="size-4" />}
											disabled={index === 0}
											onClick={() => removePrice(index)}
										>
											{t('Narxni o‘chirish')}
										</Button>
									</div>
								);
							})}
							<Button
								variant="outline"
								type="button"
								size="md"
								className="self-end"
								icon={<PlusCircleIcon className="size-4" />}
								onClick={() =>
									appendPrice({
										amount: 0,
										currency_id: '',
										interval: ExtendedBillingInterval.MONTH,
										interval_count: 1,
									})
								}
							>
								{t("Tarif narxini qo'shish")}
							</Button>
						</div>
					</div>
					<div className="sticky bottom-0 left-0 w-full border-t bg-background">
						<div className="flex w-full justify-end gap-4 py-4 align-middle">
							<Button
								onClick={() => {
									if (!isDirty) navigate('/plans');
									else handleStateChange(true);
								}}
								full
								variant="outline"
								type="button"
								className="z-20"
								disabled={isPending}
							>
								{t('Bekor qilish')}
							</Button>
							<Button
								className="w-20"
								full
								loading={isPending}
								disabled={!isValid || !isDirty}
								type="submit"
							>
								{t('Saqlash')}
							</Button>
						</div>
					</div>
				</form>
			</Form>
		</div>
	);
};
