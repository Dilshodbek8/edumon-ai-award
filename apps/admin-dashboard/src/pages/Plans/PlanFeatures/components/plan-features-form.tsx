import {
	handleApiError,
	usePlanFeatureControllerCreate,
	usePlanFeatureControllerFindOne,
	usePlanFeatureControllerUpdate,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
	Textarea,
} from '@esm-front/shared-ui';
import { PlanFeatures as PlanFeaturesEnum } from '@esm-front/shared/enum';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { TPlanFeatures } from '@esm-front/shared/types';
import { type FC, useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../main';
import type { PlanFeaturesSchemaType } from '../schema';

interface Props {
	setActions: SetPageActions;
}

export const PlanFeaturesForm: FC<Props> = ({ setActions }) => {
	const form = useFormContext<PlanFeaturesSchemaType>();
	const { t } = useTranslation();
	const [id, setId] = useQueryState('id', parseAsString);

	const createMutation = usePlanFeatureControllerCreate();
	const updatePlanFeatureMutation = usePlanFeatureControllerUpdate();

	const {
		handleSubmit,
		control,
		formState: { isDirty, isValid },
		reset,
	} = form;

	const { data } = usePlanFeatureControllerFindOne<TPlanFeatures>(id!, {
		query: {
			enabled: !!id,
		},
	});
	const planFeaturesTypeOptions = [
		{
			label: t('Using own provider key'),
			value: PlanFeaturesEnum.USING_OWN_PROVIDER_KEY,
		},
	];
	// reset a plan feature; API returns null for unset optional columns,
	// but the zod schema (and input components) expect undefined
	useEffect(() => {
		if (data) {
			reset({
				...data,
				type: data.type ?? undefined,
				description_uz: data.description_uz ?? undefined,
				description_ru: data.description_ru ?? undefined,
				description_en: data.description_en ?? undefined,
			} as Parameters<typeof reset>[0]);
		}
	}, [id, data]);

	function onSubmit(values: PlanFeaturesSchemaType) {
		const payload = {
			description_en: values.description_en!,
			description_ru: values.description_ru!,
			description_uz: values.description_uz!,
			name_en: values.name_en!,
			name_ru: values.name_ru!,
			name_uz: values.name_uz!,
			type: values.type,
		};

		if (id) {
			updatePlanFeatureMutation.mutate(
				{
					data: payload,
					id: id,
				},
				{
					onSuccess: () => {
						toast.success(t('Plan features update successfully'));
						queryClient.invalidateQueries({ queryKey: ['plans-features'] });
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
					data: payload,
				},
				{
					onSuccess: () => {
						toast.success(t('Plans features successfully created'));
						queryClient.invalidateQueries({ queryKey: ['plans-features'] });
						setActions({ isOpen: false, type: 'create' });
						form.reset();
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	}

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			className="flex h-full flex-col justify-around gap-2 overflow-y-auto"
		>
			<div className="h-full px-4">
				<div className="grid grid-cols-1 items-start justify-start gap-2 md:grid-cols-3">
					<FormInput
						control={control}
						name="name_uz"
						isRequired
						label={t('Nomi (uz)')}
						placeholder={t('Nomi uz ni kiriting')}
					/>
					<FormInput
						control={control}
						name="name_ru"
						isRequired
						label={t('Nomi (ru)')}
						placeholder={t('Nomi ru ni kiriting')}
					/>

					<FormInput
						control={control}
						name="name_en"
						isRequired
						label={t('Nomi (en)')}
						placeholder={t('Nomi en ni kiriting')}
					/>

					<FormField
						control={control}
						name="type"
						render={({ field }) => (
							<FormItem className="space-y-1">
								<FormLabel>{t('Turi')}</FormLabel>
								<FormControl>
									<ReactSelect
										placeholder={t('Select plan feature type')}
										{...field}
										options={planFeaturesTypeOptions}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name="description_uz"
						render={({ field }) => {
							return (
								<FormItem className="space-y-1">
									<FormLabel>{t('Izoh (uz)')}</FormLabel>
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
								<FormItem className="space-y-1">
									<FormLabel>{t('Izoh (ru)')}</FormLabel>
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
								<FormItem className="space-y-1">
									<FormLabel>{t('Izoh (en)')}</FormLabel>
									<FormControl>
										<Textarea {...field} placeholder={t('Izoh en ni kiriting')} />
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
				</div>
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
						loading={createMutation.isPending || updatePlanFeatureMutation.isPending}
						disabled={!isDirty || !isValid}
					>
						{t('Saqlash')}
					</Button>
				</div>
			</CredenzaFooter>
		</form>
	);
};
