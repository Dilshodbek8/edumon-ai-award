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
	FullScreenLoader,
	ReactSelect,
	Textarea,
} from '@esm-front/shared-ui';

import {
	PermissionAction,
	usePermissionControllerCreate,
	usePermissionControllerFindOne,
	usePermissionControllerUpdate,
	type PermissionEntity,
} from '@esm-front/shared';
import type { PermissionType } from '@esm-front/shared/enum';
import { scopeOptions } from '@esm-front/shared/variables';
import { AxiosError } from 'axios';
import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../main';
import type { PermissionSchema } from '../schema';
import PermissionGroupOptionsField from './fields/permission-group';
import PermissionTypeFields from './fields/permission-type';
import RelatedPermissionFields from './fields/related-permissions';

export default function PermissionForm({
	close,
}: {
	close: (value: boolean) => void;
}) {
	const { t } = useTranslation();
	const form = useFormContext<PermissionSchema>();
	const [id, setId] = useQueryState('id', parseAsString);

	const patchSinglePermissionApi = usePermissionControllerUpdate();

	const { data: permission, isLoading } =
		usePermissionControllerFindOne<PermissionEntity>(id!, {
			query: {
				queryKey: ['permission', id],
				enabled: !!id,
			},
		});

	const scope = scopeOptions(t);

	const createMutation = usePermissionControllerCreate();

	const {
		reset,
		formState: { isValid, isDirty },
	} = form;

	const actionOptions = [
		{ label: t('Bajarish'), value: PermissionAction.DO },
		{ label: t('Yaratish'), value: PermissionAction.CREATE },
		{ label: t('Tahrirlash'), value: PermissionAction.UPDATE },
		{ label: t("O'chirish"), value: PermissionAction.DELETE },
		{ label: t("Ko'rish"), value: PermissionAction.READ },
	];

	function onSubmit(values: PermissionSchema) {
		const payload = {
			structure: 'PERMISSION' as const,
			description_en: values.description_en as string,
			description_ru: values.description_ru as string,
			description_uz: values.description_uz as string,
			name_en: values.name_en as string,
			name_ru: values.name_ru as string,
			name_uz: values.name_uz as string,
			permission_action: values.permission_action,
			scope: values.scope,
			parent_id: values.parent_id,
			related_permissions: values.related_permissions || [],
			permission_type: values.permission_type,
		};

		if (id) {
			patchSinglePermissionApi.mutate(
				{
					id,
					data: payload,
				},
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['permission'] });
						toast.success('Muvaffaqiyatli yangilandi');
						close(false);
						setId(null);
						form.reset();
					},
					onError: (err) => {
						if (err instanceof AxiosError) {
							toast.error(err.response?.data?.message);
						}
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
						queryClient.invalidateQueries({ queryKey: ['permission'] });
						toast.success('Muvaffaqiyatli yaratildi');
						close(false);
						form.reset();
					},
					onError: (err) => {
						if (err instanceof AxiosError) {
							toast.error(err.response?.data?.message);
						}
					},
				},
			);
		}
	}

	useEffect(() => {
		if (permission) {
			reset({
				...permission,
				parent_id: permission.parent_id ?? '',
				permission_type: permission.permission_type as unknown as PermissionType,
				description_uz: permission.description_uz ?? undefined,
				description_ru: permission.description_ru ?? undefined,
				description_en: permission.description_en ?? undefined,
				related_permissions: permission.related_permissions?.map((p) => p.id) ?? [],
			});
		}
	}, [permission]);

	return (
		<form onSubmit={form.handleSubmit(onSubmit)} className="overflow-y-auto">
			{isLoading ? (
				<FullScreenLoader />
			) : (
				<div className="grid grid-cols-1 gap-4 px-4 sm:grid-cols-2 md:grid-cols-2">
					<FormField
						control={form.control}
						name="scope"
						render={({ field }) => {
							return (
								<FormItem>
									<FormLabel>{t('Qamrovi')}</FormLabel>
									<FormControl>
										<ReactSelect
											{...field}
											isSearchable={false}
											options={scope}
											placeholder={t('Qamrovini tanlang')}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
					<FormField
						control={form.control}
						name="permission_action"
						render={({ field }) => {
							return (
								<FormItem>
									<FormLabel>{t('Ruxsat amallari')}</FormLabel>
									<FormControl>
										<ReactSelect
											{...field}
											placeholder={t('Bajariladigan amalni tanlang')}
											isSearchable={false}
											options={actionOptions}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
					<PermissionGroupOptionsField />
					<PermissionTypeFields />
					<FormInput
						control={form.control}
						name="name_uz"
						placeholder={t('Ruxsat Nomi')}
						label={t('Nomi (uz)')}
					/>
					<FormInput
						control={form.control}
						name="name_ru"
						placeholder={t('Ruxsat Nomi')}
						label={t('Nomi (ru)')}
					/>
					<FormInput
						control={form.control}
						name="name_en"
						placeholder={t('Ruxsat Nomi')}
						label={t('Nomi (en)')}
					/>
					<RelatedPermissionFields />
					<FormField
						control={form.control}
						name="description_uz"
						render={({ field }) => {
							return (
								<FormItem>
									<label className="mb-1.5 block text-sm" htmlFor="description_uz">
										{t('Tavsifi (uz)')}
									</label>
									<FormControl>
										<Textarea
											value={field.value as string}
											onChange={field.onChange}
											id="description_uz"
											placeholder={t('Ruxsat tavsifi')}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
					<FormField
						control={form.control}
						name="description_ru"
						render={({ field }) => {
							return (
								<FormItem>
									<label className="mb-1.5 block text-sm" htmlFor="description_ru">
										{t('Tavsifi (ru)')}
									</label>
									<FormControl>
										<Textarea
											value={field.value as string}
											onChange={field.onChange}
											id="description_ru"
											placeholder={t('Ruxsat tavsifi')}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
					<FormField
						control={form.control}
						name="description_en"
						render={({ field }) => {
							return (
								<FormItem className="my-3">
									<label className="mb-1.5 block text-sm" htmlFor="description_en">
										{t('Tavsifi (en)')}
									</label>
									<FormControl>
										<Textarea
											placeholder={t('Ruxsat tavsifi')}
											value={field.value as string}
											onChange={field.onChange}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
				</div>
			)}
			<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
				<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
					<CredenzaClose asChild>
						<Button
							variant="outline"
							className="w-full shadow-none hover:bg-background"
						>
							{t('Bekor qilish')}
						</Button>
					</CredenzaClose>
					<Button
						disabled={!isValid || !isDirty}
						loading={createMutation.isPending || patchSinglePermissionApi.isPending}
						className="w-full"
						type="submit"
					>
						{t('Saqlash')}
					</Button>
				</div>
			</CredenzaFooter>
		</form>
	);
}
