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
} from '@esm-front/shared-ui';

import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	handleApiError,
	usePermissionControllerCreate,
	usePermissionControllerFindOne,
	usePermissionControllerUpdate,
	usePermissionControllerGetResource,
	PermissionStructure,
	Scope,
	type PermissionEntity,
} from '@esm-front/shared';
import type { APIResponse } from '@esm-front/shared/types';
import { scopeOptions } from '@esm-front/shared/variables';
import { useEffect, useRef } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../main';
import type { PermissionGroupSchema } from '../schema';

interface Props {
	readonly close: (value: boolean) => void;
}

export default function PermissionGroupForm({ close }: Props): JSX.Element {
	const { t } = useTranslation();

	const form = useFormContext<PermissionGroupSchema>();

	const selectedScope = form.watch('scope');

	const { data: permissionSections } = usePermissionControllerGetResource<
		APIResponse<PermissionEntity>
	>(
		{
			scope: selectedScope || Scope.OUTER,
			structure: PermissionStructure.GROUP,
			pageable: false,
		},
		{
			query: {
				queryKey: ['permission-section-options', { scope: selectedScope || Scope.OUTER, structure: PermissionStructure.GROUP }],
				enabled: !!selectedScope,
			},
		},
	);

	const prevScopeRef = useRef(selectedScope);

	useEffect(() => {
		if (prevScopeRef.current && prevScopeRef.current !== selectedScope) {
			form.setValue('parent_id', undefined as unknown as string, { shouldValidate: true });
		}
		prevScopeRef.current = selectedScope;
	}, [selectedScope]);

	const [id, setId] = useQueryState('id', parseAsString);

	const updateMutation = usePermissionControllerUpdate();
	const { data: PermissionGroup, isLoading: permissionGroupLoading } =
		usePermissionControllerFindOne<PermissionEntity>(id!, {
			query: {
				enabled: !!id,
			},
		});

	const createMutation = usePermissionControllerCreate();
	const scope = scopeOptions(t);

	function onSubmit(data: PermissionGroupSchema) {
		if (id) {
			updateMutation.mutate(
				{ data, id },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['permission-section'] });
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
				{
					data: { ...data, structure: 'SECTION' },
				},
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['permission-section'] });
						toast.success(t('Muvaffaqiyatli yaratildi'));
						close(false);
						form.reset();
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	}

	useEffect(() => {
		if (PermissionGroup) {
			form.reset({
				...PermissionGroup,
				parent_id: PermissionGroup.parent_id ?? undefined,
			});
		}
	}, [PermissionGroup]);

	const permissionSectionOptions = useCreateSelectOptions(permissionSections?.data, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	const {
		control,
		formState: { isDirty, isValid },
	} = form;

	return (
		<>
			{permissionGroupLoading ? (
				<FullScreenLoader />
			) : (
				<form
					onSubmit={form.handleSubmit(onSubmit)}
					className="flex h-full flex-col justify-around"
				>
					<div className="flex h-full flex-col gap-3 px-4 pb-3">
						<FormInput
							control={form.control}
							name="name_uz"
							placeholder={t('Nomi')}
							label={t('Nomi (uz)')}
							isRequired
						/>
						<FormInput
							control={form.control}
							name="name_ru"
							isRequired
							placeholder={t('Nomi')}
							label={t('Nomi (ru)')}
						/>
						<FormInput
							control={form.control}
							name="name_en"
							isRequired
							placeholder={t('Nomi')}
							label={t('Nomi (en)')}
						/>

						<FormField
							control={form.control}
							name="scope"
							render={({ field }) => {
								return (
									<FormItem>
										<FormLabel isRequired>{t('Qamrovi')}</FormLabel>
										<FormControl>
											<ReactSelect
												{...field}
												placeholder={t('Qamrovini tanlang')}
												isSearchable={false}
												options={scope}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								);
							}}
						/>
						<FormField
							control={control}
							name="parent_id"
							render={({ field }) => {
								return (
									<FormItem>
										<FormLabel isRequired>{t("Ruxsat bo'limi")}</FormLabel>
										<FormControl>
											<ReactSelect
												{...field}
												isClearable
												isLoading={permissionGroupLoading}
												menuPlacement="top"
												options={permissionSectionOptions}
												placeholder={t("Ruxsat bo'limidan tanlang")}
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
									variant="outline"
									className="w-full shadow-none hover:bg-background"
								>
									{t('Bekor qilish')}
								</Button>
							</CredenzaClose>
							<Button
								disabled={!isValid || !isDirty}
								loading={createMutation.isPending || updateMutation.isPending}
								className="w-full"
								type="submit"
							>
								{t('Saqlash')}
							</Button>
						</div>
					</CredenzaFooter>
				</form>
			)}
		</>
	);
}
