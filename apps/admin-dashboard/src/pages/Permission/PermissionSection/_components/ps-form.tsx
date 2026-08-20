import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	Form,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	Loader,
	ReactSelect,
} from '@esm-front/shared-ui';

import {
	handleApiError,
	usePermissionControllerCreate,
	usePermissionControllerFindOne,
	usePermissionControllerUpdate,
	type PermissionEntity,
} from '@esm-front/shared';
import { scopeOptions } from '@esm-front/shared/variables';
import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../main';
import type { PermissionGroupSchema } from '../schema';

export default function PermissionSectionForm({
	close,
}: {
	close: (value: boolean) => void;
}) {
	const { t } = useTranslation();

	const [id, setId] = useQueryState('id', parseAsString);
	const identifier = id;
	const form = useFormContext<PermissionGroupSchema>();

	const { data: permissionSection, isLoading } =
		usePermissionControllerFindOne<PermissionEntity>(identifier!, {
			query: {
				enabled: !!identifier,
				queryKey: ['permission-section', { identifier }],
			},
		});

	const patchMutation = usePermissionControllerUpdate();
	const createMutation = usePermissionControllerCreate();

	const scope = scopeOptions(t);

	function onSubmit(data: PermissionGroupSchema) {
		if (identifier) {
			patchMutation.mutate(
				{ data, id: identifier },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['permission-sections'] });
						toast.success('Muvaffaqiyatli yangilandi');
						close(false);
						setId(null);
						form.reset();
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			createMutation.mutate(
				{ data: { ...data, structure: 'GROUP' } },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['permission-sections'] });
						toast.success(t('Muvaffaqiyatli yaratildi'));
						form.reset();
						close(false);
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	}

	useEffect(() => {
		if (permissionSection) {
			form.reset({
				...permissionSection,
			});
		}
	}, [permissionSection]);

	const {
		formState: { isDirty, isValid },
	} = form;

	return (
		<>
			{isLoading ? (
				<div className="flex h-screen flex-col items-center justify-center">
					<Loader />
				</div>
			) : (
				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(onSubmit)}
						className="flex h-full flex-col justify-around overflow-y-auto"
					>
						<div className="flex h-full flex-col gap-2 px-4 pb-2">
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
													placeholder={t('Qamrovini tanlash')}
													isSearchable={false}
													options={scope}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									);
								}}
							/>
							<FormInput
								control={form.control}
								name="name_uz"
								placeholder={t("Ruxsat bo'limi nomi")}
								label={t('Nomi (uz)')}
								isRequired
							/>
							<FormInput
								control={form.control}
								name="name_ru"
								isRequired
								placeholder={t("Ruxsat bo'limi nomi")}
								label={t('Nomi (ru)')}
							/>
							<FormInput
								control={form.control}
								name="name_en"
								isRequired
								placeholder={t("Ruxsat bo'limi nomi")}
								label={t('Nomi (en)')}
							/>
						</div>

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
									full
									loading={createMutation.isPending || createMutation.isPending}
									className="w-full"
									type="submit"
								>
									{t('Saqlash')}
								</Button>
							</div>
						</CredenzaFooter>
					</form>
				</Form>
			)}
		</>
	);
}
