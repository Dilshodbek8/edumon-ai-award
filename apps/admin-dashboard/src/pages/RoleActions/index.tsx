import {
	Button,
	DynamicBreadcrumbs,
	EmptyPlaceholder,
	Form,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	Loader,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
	Textarea,
} from '@esm-front/shared-ui';

import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	usePermissionControllerFindPermissionToCreateRole,
	useVirtualRoleControllerCreate,
	useVirtualRoleControllerFindOne,
	useVirtualRoleControllerUpdate,
	Scope,
	type PermissionEntity,
} from '@esm-front/shared';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { zodResolver } from '@hookform/resolvers/zod';
import { AxiosError } from 'axios';
import { GraduationCap, ShieldIcon, ShieldCheck } from 'lucide-react';
import { Fragment, useCallback, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import useUserStore from '../../store/useUserDataStore';
import { PermissionGroupRow } from './_components/permission-group-row';
import { RoleActionButtons } from './_components/roleActions';
import { rolesFormSchema, type rolesFormSchemaType } from './schema';

export default function RolesActions() {
	const { t } = useTranslation();
	const params = useParams<{ id: string }>() as { id: string };

	const form = useForm<rolesFormSchemaType>({
		resolver: zodResolver(rolesFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			name: '',
			description: '',
			permissions: [],
		},
	});

	const { translate } = useTranslationHook();

	const { control, handleSubmit, reset, setValue, getValues, trigger } = form;

	const patchMutation = useVirtualRoleControllerUpdate();
	const createMutation = useVirtualRoleControllerCreate();

	const { data: role, isLoading: roleLoading } = useVirtualRoleControllerFindOne(
		params?.id!,
		{
			query: {
				enabled: !!params?.id,
			},
		},
	);

	const { data: permissions, isLoading: permissionsLoading } =
		usePermissionControllerFindPermissionToCreateRole<Array<PermissionEntity>>(
			{
				scope: Scope.INNER,
			},
			{
				query: {
					queryKey: ['permissions', { scope: Scope.INNER }],
				},
			},
		);

	const { userData } = useUserStore();
	const navigate = useNavigate();

	function onSubmit(data: rolesFormSchemaType) {
		const submitData = {
			description: data.description as string,
			name: data.name,
			permissions: data.permissions as string[],
			scope: Scope.INNER,
		};
		if (params?.id) {
			patchMutation.mutate(
				{
					id: params?.id,
					data: submitData,
				},
				{
					onSuccess: () => {
						toast.success(t('Rol muvaffaqiyatli yangilandi'));
						navigate('/roles');
					},
					onError: (err) => {
						if (err instanceof AxiosError) {
							toast.error(t(err.response?.data.message?.toString()));
						}
					},
				},
			);
		} else {
			createMutation.mutate(
				{ data: submitData },
				{
					onSuccess: () => {
						toast.success(t("Rol muvaffaqiyatli qo'shildi"));
						navigate('/roles');
					},
					onError: (err) => {
						if (err instanceof AxiosError) {
							toast.error(t(err.response?.data.message?.toString()));
						}
					},
				},
			);
		}
	}

	const checkAllRows = (
		relatedPermissions: Array<{ id: string }>,
		isChecked: boolean,
	) => {
		const currentPermissions = getValues('permissions') || [];
		const relatedPermissionIds = relatedPermissions.map((perm) => perm.id);

		if (isChecked) {
			const updatedPermissions = [
				...new Set([...currentPermissions, ...relatedPermissionIds]),
			];
			setValue('permissions', updatedPermissions, { shouldDirty: true });
		} else {
			const updatedPermissions = currentPermissions.filter(
				(id) => !relatedPermissionIds.includes(id),
			);
			setValue('permissions', updatedPermissions, { shouldDirty: true });
		}
		trigger('permissions');
	};

	const handleCheckboxChange = (
		permission: PermissionEntity | undefined,
		isChecked: boolean,
	) => {
		if (permission?.related_permissions?.length) {
			checkAllRows(permission.related_permissions, isChecked);
		}

		const currentPermissions = getValues('permissions') || [];

		if (isChecked) {
			setValue('permissions', [...currentPermissions, permission?.id!], {
				shouldDirty: true,
			});
		} else {
			setValue(
				'permissions',
				currentPermissions.filter((id) => id !== permission?.id),
				{ shouldDirty: true },
			);
		}
		trigger('permissions');
	};

	const isAllChecked = (relatedPermissions: Array<{ id: string }>) => {
		const selectedPermissions = watch('permissions') || [];
		if (relatedPermissions.length === 0) return false;
		return relatedPermissions.every((perm) =>
			selectedPermissions.includes(perm.id),
		);
	};

	const { watch } = form;

	// Map "${TYPE}_${ACTION}" → cascaded permission ids (self + related).
	// Mirrors the user-dashboard CreateRolePage lookup so template buttons can
	// pre-select permissions by type/action.
	const permissionLookup = useMemo(() => {
		const map = new Map<string, string[]>();
		permissions?.forEach((group) => {
			group.children?.forEach((section) => {
				section.children?.forEach((permission) => {
					const key = `${permission.permission_type}_${permission.permission_action}`;
					const cascadeIds = [
						permission.id,
						...(permission.related_permissions ?? []).map((p) => p.id),
					];
					map.set(key, cascadeIds);
				});
			});
		});
		return map;
	}, [permissions]);

	const moderatorPermissionKeys = useMemo(
		() => [
			'REQUEST_DEMO_READ',
			'TEST_READ',
			'RESOURCE_READ',
			'VOCABULARY_CARD_READ',
			'GENERAL_SETTING_READ',
			'ADDRESS_READ',
			'ROLE_AND_PERMISSION_READ',
			'PLAN_READ',
			'BLOG_READ',
			'DOCUMENTATION_READ',
			'PROFILE_READ',
		],
		[],
	);

	const moderatorPermissionIds = useMemo(
		() =>
			Array.from(
				new Set(
					moderatorPermissionKeys.flatMap((key) => permissionLookup.get(key) ?? []),
				),
			),
		[moderatorPermissionKeys, permissionLookup],
	);

	const watchedPermissionIds = watch('permissions') ?? [];
	const isModeratorActive =
		moderatorPermissionIds.length > 0 &&
		moderatorPermissionIds.every((id) => watchedPermissionIds.includes(id));

	const applyModeratorTemplate = useCallback(() => {
		if (moderatorPermissionIds.length === 0) return;
		const current = getValues('permissions') ?? [];
		const next = isModeratorActive
			? current.filter((id) => !moderatorPermissionIds.includes(id))
			: Array.from(new Set([...current, ...moderatorPermissionIds]));
		setValue('permissions', next, { shouldDirty: true });
		trigger('permissions');
	}, [moderatorPermissionIds, isModeratorActive, getValues, setValue, trigger]);

	useEffect(() => {
		if (params?.id && role) {
			reset({
				description: role?.description,
				name: role?.name,
				permissions: role?.permissions.map((perm) => perm.id),
			});
		}
	}, [params?.id, role]);

	if (roleLoading || permissionsLoading) {
		return (
			<div className="flex h-screen w-full items-center justify-center">
				<Loader />
			</div>
		);
	}

	return (
		<div className="flex flex-1 flex-col overflow-hidden">
			<div className="m-4 flex items-center justify-between flex-wrap gap-2">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Rollar'),
							link: '/roles',
						},
						{
							title: params?.id ? t('Rolni tahrirlash') : t("Rol qo'shish"),
							link: window.location.pathname,
						},
					]}
				/>

				<Button
					disabled={!form.formState.isDirty}
					onClick={() => reset()}
					variant="secondary"
					type="button"
				>
					{t('Tozalash')}
				</Button>
			</div>
			<Form {...form}>
				<div className="flex justify-between px-4 pb-2">
					<h3 className="xl:text-xl lg:text-lg text-base">
						{params?.id ? t('Rolni tahrirlash') : t("Rol qo'shish")}
					</h3>
				</div>

				<form
					onSubmit={handleSubmit(onSubmit)}
					className="flex flex-1 flex-col overflow-hidden"
				>
					<div className="flex-1 overflow-y-auto px-4">
						<div className="flex justify-between py-4">
							<div className="w-full">
								<div className="flex w-full flex-wrap gap-3 md:flex-nowrap">
									<FormInput
										control={control}
										name="name"
										isRequired
										placeholder={t('Nomi')}
										label={t('Nomi')}
									/>
								</div>
								<div className="mt-3 flex w-full flex-col gap-3 md:flex-row">
									<FormField
										name="description"
										render={({ field }) => (
											<FormItem className="w-full">
												<FormLabel htmlFor="description">{t('Tavsif')}</FormLabel>
												<FormControl>
													<Textarea
														id="description"
														{...field}
														placeholder={t('Rol tavsifini kiriting')}
													/>
												</FormControl>
											</FormItem>
										)}
									/>
								</div>
							</div>
						</div>

						{permissions?.length ? (
							<div className="mb-4 flex flex-wrap items-center gap-3">
								<p className="text-sm font-medium text-foreground">
									{t('Tayyor shablonlar')}:
								</p>
								<Button
									type="button"
									variant={isModeratorActive ? 'default' : 'outline'}
									size="sm"
									disabled={moderatorPermissionIds.length === 0}
									onClick={applyModeratorTemplate}
									className="gap-1.5 transition-all"
								>
									<ShieldCheck className="h-4 w-4" />
									<span>{t('Moderator')}</span>
									<span
										className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium tabular-nums ${
											isModeratorActive
												? 'bg-primary-foreground/20 text-primary-foreground'
												: 'bg-foreground/10 text-foreground/70'
										}`}
									>
										{moderatorPermissionIds.length}
									</span>
								</Button>
							</div>
						) : null}

						<div className="mt-5 overflow-hidden rounded-2xl border">
							{!permissions?.length ? (
								<EmptyPlaceholder className="border-none shadow-none text-center">
									<EmptyPlaceholder.Icon icon={<ShieldIcon />} />
									<EmptyPlaceholder.Title>
										{t('Ushbu rolga tegishli ruxsatlar mavjud emas')}
									</EmptyPlaceholder.Title>
									<EmptyPlaceholder.Description>
										{t('Ushbu rolga tegishli ruxsatlar hali yaratilmagan')}
									</EmptyPlaceholder.Description>
								</EmptyPlaceholder>
							) : (
								<div className="relative overflow-y-auto max-h-screen">
									<table className="rounded-md border-border w-full h-14 overflow-clip relative">
										<TableHeader className="sticky w-full -top-1 h-14 border-b-2 border-border rounded-t-md bg-background z-10">
											<TableRow className="border text-center">
												<TableHead className="min-w-48 pl-4 md:w-1/2 lg:text-base text-sm font-semibold">
													<p className="pl-4">{t('Amallar')}</p>
												</TableHead>
												<TableHead className="min-w-20 text-center lg:text-base text-sm font-semibold">
													{t('Hammasi')}
												</TableHead>
												<TableHead className="min-w-20 text-center lg:text-base text-sm font-semibold">
													{t('Bajarish')}
												</TableHead>
												<TableHead className="min-w-20 text-center lg:text-base text-sm font-semibold">
													{t(`Ko'rish`)}
												</TableHead>
												<TableHead className="min-w-20 text-center lg:text-base text-sm font-semibold">
													{t('Tahrirlash')}
												</TableHead>
												<TableHead className="min-w-20 text-center lg:text-base text-sm font-semibold">
													{t("O'chirish")}
												</TableHead>
												<TableHead className="min-w-20 text-center lg:text-base text-sm font-semibold">
													{t('Yaratish')}
												</TableHead>
											</TableRow>
										</TableHeader>
										<TableBody>
											{permissions?.map((item, index) => {
												return (
													<Fragment key={`item-${index}`}>
														<TableRow>
															<TableCell className="py-3 pl-4" colSpan={7}>
																<div className="flex items-center gap-2">
																	<GraduationCap
																		width={ACTIONS_ICON_SIZE * 1.5}
																		height={ACTIONS_ICON_SIZE * 1.5}
																		color="#6941C6"
																	/>
																	<p className="truncate font-normal lg:text-lg text-base">
																		{translate(item, 'name')}
																	</p>
																</div>
															</TableCell>
														</TableRow>
														{item?.children?.map((item: PermissionEntity, _) => {
															return (
																<PermissionGroupRow
																	handleCheckboxChange={handleCheckboxChange}
																	isAllChecked={isAllChecked}
																	key={item.id}
																	item={item}
																	checkAllRows={checkAllRows}
																/>
															);
														})}
													</Fragment>
												);
											})}
										</TableBody>
									</table>
								</div>
							)}
						</div>
					</div>
					<RoleActionButtons
						isPending={createMutation.isPending || patchMutation.isPending}
					/>
				</form>
			</Form>
		</div>
	);
}
