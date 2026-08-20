import {
	type CreatePlanUsageTypeDto,
	handleApiError,
	usePlanUsageTypeControllerCreate,
	usePlanUsageTypeControllerFindOne,
	usePlanUsageTypeControllerUpdate,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FullScreenLoader,
	Input,
	ReactSelect,
	Switch,
	Textarea,
} from '@esm-front/shared-ui';
import { UsageType } from '@esm-front/shared';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { TPlanUsageType } from '@esm-front/shared/types';
import { type FC, useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../main';
import type { PlanUsageSchemaTypes } from '../schema';

interface Props {
	readonly setActions: SetPageActions;
}

export const PlanUsageTypesForm: FC<Props> = ({ setActions }) => {
	const form = useFormContext<PlanUsageSchemaTypes>();
	const { t } = useTranslation();
	const [id, setId] = useQueryState('id', parseAsString);

	const createMutation = usePlanUsageTypeControllerCreate();

	const updatePlanUsageMutation = usePlanUsageTypeControllerUpdate();

	const {
		handleSubmit,
		control,
		formState: { isDirty, isValid },
		reset,
	} = form;

	const { data, isLoading } = usePlanUsageTypeControllerFindOne<TPlanUsageType>(
		id!,
		{
			query: {
				enabled: !!id,
			},
		},
	);

	// reset a plan usage type
	useEffect(() => {
		if (data) {
			reset(data);
		}
	}, [id, data]);

	function onSubmit(payload: PlanUsageSchemaTypes) {
		const data = { ...payload, usage_type: payload.usage_type as CreatePlanUsageTypeDto['usage_type'] };
		if (id) {
			updatePlanUsageMutation.mutate(
				{
					data,
					id: id,
				},
				{
					onSuccess: () => {
						toast.success(t('Reja foydalanish turi muvaffaqiyatli yangilandi'));
						queryClient.invalidateQueries({ queryKey: ['plan-usage-types'] });
						setActions({ isOpen: false, type: 'update' });
						form.reset();
						setId(null);
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			createMutation.mutate(
				{
					data,
				},
				{
					onSuccess: () => {
						toast.success(t('Reja foydalanish turi muvaffaqiyatli yaratildi'));
						queryClient.invalidateQueries({ queryKey: ['plan-usage-types'] });
						setActions({ isOpen: false, type: 'create' });
						form.reset();
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	}

	const planUsageTypeOptions = [
		{
			label: t('Filial cheklovi'),
			value: UsageType.BRANCH_LIMIT,
		},
		{
			label: t('Talabalar soni cheklovi'),
			value: UsageType.STUDENT_LIMIT,
		},
		{
			label: t('Xotira hajmi'),
			value: UsageType.STORAGE,
		},
		{
			label: t('AI krediti'),
			value: UsageType.AI_CREDIT,
		},
		{
			label: t("Resurslarni qayta ishlash krediti (sahifa bo'yicha)"),
			value: UsageType.RESOURCES_PARSING_CREDITS_BY_PAGE,
		},
		{
			label: t('Test nusxalash cheklovi'),
			value: UsageType.CLONE_TEST_LIMIT,
		},
	];

	if (isLoading) {
		return <FullScreenLoader />;
	}

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			className="flex h-full flex-col justify-around gap-2 overflow-y-auto"
		>
			<div className="h-full px-4 flex flex-col gap-2">
				<div className="gap-2 flex flex-col">
					<FormField
						control={control}
						name="description_uz"
						render={({ field }) => {
							return (
								<FormItem>
									<FormLabel isRequired>{t('Izoh (uz)')}</FormLabel>
									<FormControl>
										<Textarea {...field} placeholder={t('Izoh uz ni kiriting')} />
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
					<FormField
						control={control}
						name="description_ru"
						render={({ field }) => {
							return (
								<FormItem>
									<FormLabel isRequired>{t('Izoh (ru)')}</FormLabel>
									<FormControl>
										<Textarea {...field} placeholder={t('Izoh ru ni kiriting')} />
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
					<FormField
						control={control}
						name="description_en"
						render={({ field }) => {
							return (
								<FormItem>
									<FormLabel isRequired>{t('Izoh (en)')}</FormLabel>
									<FormControl>
										<Textarea {...field} placeholder={t('Izoh en ni kiriting')} />
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
				</div>

				<div className="gap-2 flex flex-col">
					<FormField
						control={control}
						name="measurement_unit_uz"
						render={({ field }) => {
							return (
								<FormItem>
									<FormLabel isRequired>{t("O'lchov birligi (uz)")}</FormLabel>
									<FormControl>
										<Input {...field} placeholder={t("O'lchov birligini kiriting")} />
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
					<FormField
						control={control}
						name="measurement_unit_ru"
						render={({ field }) => {
							return (
								<FormItem>
									<FormLabel isRequired>{t("O'lchov birligi (ru)")}</FormLabel>
									<FormControl>
										<Input {...field} placeholder={t("O'lchov birligini kiriting")} />
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
					<FormField
						control={control}
						name="measurement_unit_en"
						render={({ field }) => {
							return (
								<FormItem>
									<FormLabel isRequired>{t("O'lchov birligi (en)")}</FormLabel>
									<FormControl>
										<Input {...field} placeholder={t("O'lchov birligini kiriting")} />
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
				</div>

				<FormField
					control={form.control}
					name="is_renewable"
					render={({ field }) => (
						<FormItem className="flex flex-row items-center justify-between rounded-lg border p-2 shadow-sm gap-3">
							<div className="space-y-0.5">
								<FormLabel isRequired>{t('Yangilanadigan obuna')}</FormLabel>
								<FormDescription className="font-medium">
									<div className="flex flex-row items-center gap-2">
										<code className="font-semibold font-mono">{t('Belgilansa')}</code>
										{t(
											'Obuna muddati tugagach, reja avtomatik ravishda yangilanadi (masalan: oylik, yillik)',
										)}
									</div>

									<div className="flex flex-row items-center gap-2">
										<code className="font-semibold font-mono">{t('Belgilanmasa')}</code>
										{t(
											'Avtomatik yangilanmaydi – muddat tugashi bilan qayta sotib olish talab qilinadi.',
										)}
									</div>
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
					name="usage_type"
					render={({ field }) => (
						<FormItem>
							<FormLabel isRequired>{t('Foydalanish turi')}</FormLabel>
							<FormControl>
								<ReactSelect
									{...field}
									menuPlacement="top"
									options={planUsageTypeOptions}
									placeholder={t('Foydalanish turini tanlang')}
									isSearchable={false}
									isClearable={false}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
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
						loading={createMutation.isPending || updatePlanUsageMutation.isPending}
						disabled={!isDirty || !isValid}
					>
						{t('Saqlash')}
					</Button>
				</div>
			</CredenzaFooter>
		</form>
	);
};
