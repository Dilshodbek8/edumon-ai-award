import { useTranslationHook } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import {
	BillingInterval,
	handleApiError,
	useAddOnControllerCreateAddOn,
	useAddOnControllerFindOneAddOn,
	useAddOnControllerUpdateAddOn,
	type CreateAddOnDto,
	type CreateAddOnDtoBillingInterval,
} from '@esm-front/shared';
import {
	Button,
	CredenzaFooter,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FormNumberInput,
	FullScreenLoader,
	Input,
	ReactSelect,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
	Switch,
	Textarea,
	type OptionType,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type {
	CurrencyEntity,
	TAddOnsDto,
	TPlanUsageType,
} from '@esm-front/shared/types';
import { useEffect, useMemo, type Dispatch, type SetStateAction } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import type { TAddOnsSchema } from '../schema';

interface IAddOnsFormProps {
	readonly setIsOpen: Dispatch<SetStateAction<boolean>>;
	readonly planUsageTypes: Array<TPlanUsageType>;
	readonly isLoadingPlanUsageTypes: boolean;
	readonly currency: APIResponse<CurrencyEntity>;
	readonly isLoadingCurrency: boolean;
}

const billingIntervalValues = Object.values(BillingInterval) as [
	BillingInterval,
	...BillingInterval[],
];

const AddOnsForm = ({
	setIsOpen,
	planUsageTypes,
	isLoadingPlanUsageTypes,
	currency,
	isLoadingCurrency,
}: IAddOnsFormProps) => {
	const form = useFormContext<TAddOnsSchema>();
	const { t } = useTranslation();

	const { handleSubmit, reset } = form;
	const [id, setId] = useQueryState('id', parseAsString);
	const createMutation = useAddOnControllerCreateAddOn();
	const updateMutation = useAddOnControllerUpdateAddOn();

	const { translate } = useTranslationHook();

	const isRecurring = useWatch({
		control: form.control,
		name: 'is_recurring',
	});

	const { data: addOn, isLoading: addOnLoading } =
		useAddOnControllerFindOneAddOn<TAddOnsDto>(id!, {
			query: {
				enabled: !!id,
				queryKey: ['add-ons', { id }],
			},
		});

	const currencyOptions: OptionType[] = useMemo(() => {
		if (!currency) return [];
		return currency.data.map((item) => ({
			label: translate(item, 'currency_name'),
			value: item.currency_code,
		}));
	}, [currency]) as OptionType[];

	const planUsageTypeOptions: OptionType[] = useMemo(() => {
		if (!planUsageTypes) return [];
		return planUsageTypes.map((item) => ({
			label: translate(item, 'description'),
			value: item.id,
		}));
	}, [planUsageTypes]) as OptionType[];

	const billingIntervalOptions = useMemo(() => {
		return billingIntervalValues.map((value) => ({
			value,
			label: value,
		}));
	}, [billingIntervalValues]);

	useEffect(() => {
		if (id) {
			reset({
				name_uz: addOn?.name_uz || '',
				name_ru: addOn?.name_ru || '',
				name_en: addOn?.name_en || '',
				description_uz: addOn?.description_uz || '',
				description_ru: addOn?.description_ru || '',
				description_en: addOn?.description_en || '',
				price: addOn?.price || 0,
				currency_id: addOn?.currency_id || '',
				is_recurring: addOn?.is_recurring || false,
				billing_interval: addOn?.billing_interval ?? BillingInterval.MONTH,
				credits_per_period: addOn?.credits_per_period || 0,
				usage_type_id: addOn?.usage_type_id || '',
				quantity: addOn?.quantity || 0,
			});
		}
	}, [id, addOn]);

	function onSubmit(values: TAddOnsSchema) {
		const payload: CreateAddOnDto = {
			name_uz: values.name_uz,
			name_ru: values.name_ru,
			name_en: values.name_en,
			price: values.price,
			currency_id: values.currency_id,
			is_recurring: values.is_recurring,
			billing_interval: values.billing_interval as CreateAddOnDtoBillingInterval,
			credits_per_period: values?.is_recurring
				? (values.credits_per_period as number)
				: undefined,
			usage_type_id: values.usage_type_id,
			quantity: values.quantity,
			description_uz: values.description_uz || undefined,
			description_ru: values.description_ru || undefined,
			description_en: values.description_en || undefined,
		};

		if (id) {
			updateMutation.mutateAsync(
				{
					id,
					data: payload,
				},
				{
					onSuccess: () => {
						toast.success(t("Qo'shimcha xizmat muvaffaqiyatli yangilandi"));
						reset();
						queryClient.invalidateQueries({
							queryKey: ['add-ons'],
						});
						setIsOpen(false);
					},
					onError: (error) => handleApiError(error),
				},
			);
		} else {
			createMutation.mutateAsync(
				{ data: payload },
				{
					onSuccess: () => {
						toast.success(t("Qo'shimcha xizmat muvaffaqiyatli yangilandi"));
						reset();
						setIsOpen(false);
						queryClient.invalidateQueries({
							queryKey: ['add-ons'],
						});
						setId(null);
					},
					onError: (error) => handleApiError(error),
				},
			);
		}
	}

	console.log(form.formState.dirtyFields);

	const isPending = createMutation.isPending || updateMutation.isPending;

	if (addOnLoading) return <FullScreenLoader />;

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			className="flex flex-col justify-around overflow-y-auto"
		>
			<div className="flex flex-col gap-4 px-4">
				<FormField
					name="name_uz"
					control={form.control}
					render={({ field }) => (
						<FormItem>
							<FormLabel isRequired>{t('Xizmat nomi (uz)')}</FormLabel>
							<FormControl>
								<Input
									{...field}
									autoFocus
									placeholder={t('Masalan: 200 ta qo‘shimcha kredit')}
								/>
							</FormControl>
							<FormDescription>
								{t(
									'Qo‘shimcha xizmatning nomini kiriting. Masalan: Extra Credits, Premium Support.',
								)}
							</FormDescription>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					name="name_ru"
					control={form.control}
					render={({ field }) => (
						<FormItem>
							<FormLabel isRequired>{t('Xizmat nomi (ru)')}</FormLabel>
							<FormControl>
								<Input
									{...field}
									placeholder={t('Masalan: 200 ta qo‘shimcha kredit')}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					name="name_en"
					control={form.control}
					render={({ field }) => (
						<FormItem>
							<FormLabel isRequired>{t('Xizmat nomi (en)')}</FormLabel>
							<FormControl>
								<Input
									{...field}
									placeholder={t('Masalan: 200 ta qo‘shimcha kredit')}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					name="currency_id"
					control={form.control}
					render={({ field }) => (
						<FormItem>
							<FormLabel isRequired>{t('Valyuta')}</FormLabel>
							<FormControl>
								<ReactSelect
									placeholder={t('Valyuta tanlang')}
									value={field.value}
									onChange={field.onChange}
									options={currencyOptions}
									isLoading={isLoadingCurrency}
									isClearable
									isSearchable={false}
								/>
							</FormControl>
							<FormDescription>
								{t('Narx qaysi valyutada belgilanishini tanlang.')}
							</FormDescription>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					name="billing_interval"
					control={form.control}
					render={({ field }) => (
						<FormItem>
							<FormLabel isRequired>{t('Hisob-kitob davri')}</FormLabel>
							<FormControl>
								<Select value={field.value as string} onValueChange={field.onChange}>
									<SelectTrigger>
										<SelectValue placeholder={t('Davrni tanlang')} />
									</SelectTrigger>
									<SelectContent>
										{billingIntervalOptions.map((option) => (
											<SelectItem key={option.value} value={option.value}>
												{option.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</FormControl>
							<FormDescription>
								{t('Ushbu xizmat uchun to‘lov davriyligini belgilang.')}
							</FormDescription>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="usage_type_id"
					render={({ field }) => (
						<FormItem>
							<FormLabel isRequired>{t('Xizmat turi')}</FormLabel>
							<FormControl>
								<ReactSelect
									placeholder={t('Xizmat turi tanlang')}
									value={field.value}
									onChange={field.onChange}
									options={planUsageTypeOptions}
									isLoading={isLoadingPlanUsageTypes}
									isClearable
									isSearchable
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					name="description_uz"
					control={form.control}
					render={({ field }) => (
						<FormItem>
							<FormLabel>{t('Izoh (uz)')}</FormLabel>
							<FormControl>
								<Textarea
									{...field}
									placeholder={t('Xizmat haqida qisqa izoh kiriting')}
								/>
							</FormControl>
							<FormDescription>
								{t(
									'Ushbu qo‘shimcha xizmat nimaga xizmat qilishi haqida qo‘shimcha ma’lumot yozing.',
								)}
							</FormDescription>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					name="description_ru"
					control={form.control}
					render={({ field }) => (
						<FormItem>
							<FormLabel>{t('Izoh (ru)')}</FormLabel>
							<FormControl>
								<Textarea
									{...field}
									placeholder={t('Xizmat haqida qisqa izoh kiriting')}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					name="description_en"
					control={form.control}
					render={({ field }) => (
						<FormItem>
							<FormLabel>{t('Izoh (en)')}</FormLabel>
							<FormControl>
								<Textarea
									{...field}
									placeholder={t('Xizmat haqida qisqa izoh kiriting')}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormNumberInput
					name="quantity"
					label={t('Miqdori')}
					isRequired
					control={form.control}
					description={t(
						'Qo‘shimcha xizmat miqdorini belgilang (masalan: 200 ta kredit).',
					)}
					placeholder={t('Masalan: 200')}
				/>

				<FormNumberInput
					name="price"
					label={t('Narxi')}
					isRequired
					control={form.control}
					decimalScale={2}
					description={t('Qo‘shimcha xizmat uchun to‘lov summasini belgilang.')}
					placeholder={t('Masalan: 10.00')}
					thousandSeparator=" "
				/>

				<FormField
					control={form.control}
					name="is_recurring"
					render={({ field }) => (
						<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm mb-2">
							<div className="space-y-0.5">
								<FormLabel isRequired>{t('Takroriy xizmat')}</FormLabel>
								<FormDescription>
									{t(
										'Agar tanlansa, bu xizmat har bir davr (oy/hafta) uchun avtomatik hisoblanadi.',
									)}
								</FormDescription>
							</div>
							<FormControl>
								<Switch
									checked={field.value}
									defaultChecked={false}
									onCheckedChange={field.onChange}
								/>
							</FormControl>
						</FormItem>
					)}
				/>
				{isRecurring && (
					<FormNumberInput
						name="credits_per_period"
						label={t('Har bir davr uchun kreditlar')}
						control={form.control}
						placeholder={t('Masalan: 200')}
						description={t(
							'Tanlangan davr ichida foydalanuvchiga beriladigan kreditlar soni.',
						)}
					/>
				)}
			</div>

			<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t z-50">
				<div className="flex w-full justify-center gap-4 p-4 align-middle">
					<Button
						onClick={() => setIsOpen(false)}
						type="reset"
						variant="outline"
						className="w-full shadow-none hover:bg-background"
					>
						{t('Bekor qilish')}
					</Button>
					<Button loading={isPending} className="w-full" type="submit">
						{t('Saqlash')}
					</Button>
				</div>
			</CredenzaFooter>
		</form>
	);
};

export default AddOnsForm;
