import {
	Button,
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	DynamicBreadcrumbs,
	DynamicTooltip,
	EmptyPlaceholder,
	Form,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormSection,
	FullScreenLoader,
	Separator,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
	Textarea,
} from '@esm-front/shared-ui';

import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	type CreateVirtualRoleDto,
	type PermissionEntity,
	handleApiError,
	usePermissionControllerFindPermissionToCreateRole,
	useVirtualRoleControllerCreate,
	useVirtualRoleControllerFindOne,
	useVirtualRoleControllerUpdate,
} from '@esm-front/shared';
import { Scope } from '@esm-front/shared';
import type { RoleData } from '@esm-front/shared/types';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { zodResolver } from '@hookform/resolvers/zod';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import {
	BarChart3,
	Banknote,
	Building2,
	Cog,
	GraduationCap,
	type LucideIcon,
	ShieldIcon,
	TrendingUp,
} from 'lucide-react';
import { Fragment, useCallback, useEffect, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import PermissionGroupRow from './components/permission-group-row';
import RoleActionButtons from './components/role-action-buttons';
import { rolesFormSchema, type rolesFormSchemaType } from './schema';

// Tailwind class for the 6 narrow header cells (Hammasi → Bajarish).
const STICKY_TH_CLASS =
	'sticky top-0 z-10 bg-background min-w-20 text-center text-base font-semibold border-b-2 border-border';

type TemplateCategoryId =
	| 'education'
	| 'sales'
	| 'finance'
	| 'operations'
	| 'analytics'
	| 'tech';

type TemplateCategory = {
	id: TemplateCategoryId;
	icon: LucideIcon;
};

const TEMPLATE_CATEGORY_ORDER: TemplateCategory[] = [
	{ id: 'operations', icon: Building2 },
	{ id: 'education', icon: GraduationCap },
	{ id: 'sales', icon: TrendingUp },
	{ id: 'finance', icon: Banknote },
	{ id: 'analytics', icon: BarChart3 },
	{ id: 'tech', icon: Cog },
];

export default function RolesActions() {
	const { t } = useTranslation();
	const params = useParams<{ id: string }>();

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

	const { control, handleSubmit, reset } = form;

	const patchMutation = useVirtualRoleControllerUpdate();
	const createMutation = useVirtualRoleControllerCreate();

	const { data: role, isLoading: roleLoading } =
		useVirtualRoleControllerFindOne<RoleData>(params?.id as string, {
			query: {
				enabled: !!params?.id,
			},
		});

	const { data: permissions, isLoading: permissionsLoading } =
		usePermissionControllerFindPermissionToCreateRole<Array<PermissionEntity>>({
			scope: Scope.OUTER,
		});

	const { userData } = useUserStore();
	const navigate = useNavigate();

	const onSubmit = useCallback(
		(data: rolesFormSchemaType) => {
			const submitData: CreateVirtualRoleDto = {
				...data,
				permissions: data?.permissions as Array<string>,
				scope: Scope.OUTER,
				description: data?.description as string,
				org_id: userData?.active_org_id as string,
			};
			if (params?.id) {
				patchMutation.mutate(
					{ id: params?.id, data: submitData },
					{
						onSuccess: () => {
							toast.success(t('Rol muvaffaqiyatli yangilandi'));
							navigate('/roles');
						},
						onError: (err) => handleApiError(err),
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
						onError: (err) => handleApiError(err),
					},
				);
			}
		},
		[
			createMutation,
			navigate,
			params?.id,
			patchMutation,
			t,
			userData?.active_org_id,
		],
	);

	useEffect(() => {
		if (params?.id && role) {
			reset({
				description: role?.description,
				name: role?.name,
				// @ts-expect-error
				permissions: role?.permissions.map((perm) => perm.id),
			});
		}
	}, [params?.id, role, reset]);

	// Translated labels — stable across renders unless the locale changes.
	// Each `checkedPermissions` is the `${TYPE}_${ACTION}` key used by
	// `permissionLookup` (which auto-cascades any `related_permissions` from
	// the API).
	const manualPermissionCheckers = useMemo(
		() => [
			{
				id: 'teacher',
				category: 'education' as TemplateCategoryId,
				name: t("O'qituvchi"),
				description: t(
					"Dars berish, jadval, guruh, talaba va kurs ma'lumotlarini ko'rish",
				),
				checkedPermissions: [
					'TEACHING_DO',
					'KANBAN_BOARD_READ',
					'SCHEDULE_READ',
					'GROUP_READ',
					'STUDENT_READ',
					'COURSE_READ',
					// General settings — view + edit
					'GENERAL_SETTING_READ',
					'GENERAL_SETTING_UPDATE',
				],
			},
			{
				id: 'academic-coordinator',
				category: 'education' as TemplateCategoryId,
				name: t("O'quv ishlari menejeri"),
				description: t(
					"Kurs va guruhlarni to'liq boshqarish, talaba/xodim/xona/dam olish kunlarini ko'rish",
				),
				checkedPermissions: [
					'DASHBOARD_READ',
					'COURSE_CREATE',
					'COURSE_READ',
					'COURSE_UPDATE',
					'COURSE_DELETE',
					'GROUP_CREATE',
					'GROUP_READ',
					'GROUP_UPDATE',
					'GROUP_DELETE',
					'STUDENT_READ',
					'STUDENT_UPDATE',
					'STAFF_READ',
					'SCHEDULE_READ',
					'ROOM_READ',
					'ROOM_UPDATE',
					'HOLIDAY_READ',
					'KANBAN_BOARD_READ',
					// General settings — view + edit
					'GENERAL_SETTING_READ',
					'GENERAL_SETTING_UPDATE',
				],
			},
			{
				id: 'sales-manager',
				category: 'sales' as TemplateCategoryId,
				name: t('Sotuv menejeri'),
				description: t(
					"Lid pipeline'ni to'liq boshqarish: Kanban, ro'yxat, bo'lim va lidlarni tahrirlash/o'chirish",
				),
				checkedPermissions: [
					'DASHBOARD_READ',
					'LEAD_BOARD_READ',
					'KANBAN_BOARD_CREATE',
					'KANBAN_BOARD_READ',
					'KANBAN_BOARD_UPDATE',
					'KANBAN_BOARD_DELETE',
					'LEAD_BOARD_LIST_READ',
					'LEAD_BOARD_LIST_UPDATE',
					'LEAD_BOARD_SECTION_READ',
					'LEAD_BOARD_SECTION_UPDATE',
					'LEAD_BOARD_LEAD_READ',
					'LEAD_BOARD_LEAD_UPDATE',
					'LEAD_BOARD_LEAD_DELETE',
					'LEAD_SOURCE_READ',
					'LEADBOARD_REPORTS_READ',
					// General settings — view + edit
					'GENERAL_SETTING_READ',
					'GENERAL_SETTING_UPDATE',
				],
			},
			{
				id: 'marketer',
				category: 'sales' as TemplateCategoryId,
				name: t('Marketolog'),
				description: t(
					'Lid manbalari, dinamik shakllar, virtual bozor mahsulotlari va teglarni boshqarish',
				),
				checkedPermissions: [
					'DASHBOARD_READ',
					'LEAD_BOARD_READ',
					'LEAD_SOURCE_CREATE',
					'LEAD_SOURCE_READ',
					'LEAD_SOURCE_UPDATE',
					'LEAD_SOURCE_DELETE',
					'DYNAMIC_FORM_CREATE',
					'DYNAMIC_FORM_READ',
					'DYNAMIC_FORM_UPDATE',
					'DYNAMIC_FORM_DELETE',
					'DYNAMIC_FORM_DO',
					'MARKET_PRODUCT_CREATE',
					'MARKET_PRODUCT_READ',
					'MARKET_PRODUCT_UPDATE',
					'KANBAN_BOARD_READ',
					'LEADBOARD_REPORTS_READ',
					'TAGS_READ',
					'TAGS_CREATE',
					// General settings — view + edit
					'GENERAL_SETTING_READ',
					'GENERAL_SETTING_UPDATE',
				],
			},
			{
				id: 'accountant',
				category: 'finance' as TemplateCategoryId,
				name: t('Buxgalter'),
				description: t(
					"Kassa, tranzaksiyalar va ish haqini to'liq boshqarish, moliyaviy hisobotlar",
				),
				checkedPermissions: [
					'DASHBOARD_READ',
					'CASH_DESK_CREATE',
					'CASH_DESK_READ',
					'CASH_DESK_UPDATE',
					'CASH_DESK_DELETE',
					'TRANSACTIONS_CREATE',
					'TRANSACTIONS_READ',
					'SALARY_CREATE',
					'SALARY_READ',
					'SALARY_UPDATE',
					'SALARY_DELETE',
					'KANBAN_BOARD_READ',
					'FINANCE_REPORTS_READ',
					'STUDENT_READ',
					// General settings — view + edit
					'GENERAL_SETTING_READ',
					'GENERAL_SETTING_UPDATE',
				],
			},
			{
				id: 'cashier',
				category: 'finance' as TemplateCategoryId,
				name: t('Kassir'),
				description: t(
					"Faqat to'lov qabul qilish: kassani ko'rish, tranzaksiyalar yaratish/ko'rish",
				),
				checkedPermissions: [
					'KANBAN_BOARD_READ',
					'CASH_DESK_READ',
					'TRANSACTIONS_CREATE',
					'TRANSACTIONS_READ',
					'STUDENT_READ',
					// General settings — view + edit
					'GENERAL_SETTING_READ',
					'GENERAL_SETTING_UPDATE',
				],
			},
			{
				id: 'reception',
				category: 'operations' as TemplateCategoryId,
				name: t('Qabulxona'),
				description: t(
					"Talaba yaratish/yangilash, lid bo'limini (Kanban) to'liq boshqarish, guruh va dars jadvalini ko'rish",
				),
				checkedPermissions: [
					'STUDENT_CREATE',
					'STUDENT_READ',
					'STUDENT_UPDATE',
					// Lead Board — full control
					'LEAD_BOARD_READ',
					'LEAD_BOARD_LIST_CREATE',
					'LEAD_BOARD_LIST_READ',
					'LEAD_BOARD_LIST_UPDATE',
					'LEAD_BOARD_LIST_DELETE',
					'LEAD_BOARD_SECTION_CREATE',
					'LEAD_BOARD_SECTION_READ',
					'LEAD_BOARD_SECTION_UPDATE',
					'LEAD_BOARD_SECTION_DELETE',
					'LEAD_BOARD_LEAD_CREATE',
					'LEAD_BOARD_LEAD_READ',
					'LEAD_BOARD_LEAD_UPDATE',
					'LEAD_BOARD_LEAD_DELETE',
					// Kanban view of the lead board
					'KANBAN_BOARD_CREATE',
					'KANBAN_BOARD_READ',
					'KANBAN_BOARD_UPDATE',
					'KANBAN_BOARD_DELETE',
					'GROUP_READ',
					'SCHEDULE_READ',
					// General settings — view + edit
					'GENERAL_SETTING_READ',
					'GENERAL_SETTING_UPDATE',
				],
			},
			{
				id: 'hr',
				category: 'operations' as TemplateCategoryId,
				name: t('HR'),
				description: t(
					"Xodimlarni to'liq boshqarish, ish haqini ko'rish, rollar va tashkilot sozlamalarini boshqarish",
				),
				checkedPermissions: [
					'DASHBOARD_READ',
					'STAFF_CREATE',
					'STAFF_READ',
					'STAFF_UPDATE',
					'STAFF_DELETE',
					'SALARY_READ',
					// Roles & permissions — full control
					'KANBAN_BOARD_READ',
					'ROLE_AND_PERMISSION_CREATE',
					'ROLE_AND_PERMISSION_READ',
					'ROLE_AND_PERMISSION_UPDATE',
					'ROLE_AND_PERMISSION_DELETE',
					// General settings — view + edit
					'GENERAL_SETTING_READ',
					'GENERAL_SETTING_UPDATE',
				],
			},
			{
				id: 'branch-manager',
				category: 'operations' as TemplateCategoryId,
				name: t('Filial menejeri'),
				description: t(
					"Filialni to'liq boshqarish: lid, kurs, guruh, talaba va xodimlar; kassa/tranzaksiyalarni ko'rish; tashkilot sozlamalari va hisobotlar",
				),
				checkedPermissions: [
					// Dashboard (Boshqaruv) + Branch
					'DASHBOARD_READ',
					'BRANCH_READ',
					'BRANCH_UPDATE',
					// Lead Board (full) + Kanban
					'LEAD_BOARD_READ',
					'LEAD_BOARD_LIST_CREATE',
					'LEAD_BOARD_LIST_READ',
					'LEAD_BOARD_LIST_UPDATE',
					'LEAD_BOARD_LIST_DELETE',
					'LEAD_BOARD_SECTION_CREATE',
					'LEAD_BOARD_SECTION_READ',
					'LEAD_BOARD_SECTION_UPDATE',
					'LEAD_BOARD_SECTION_DELETE',
					'LEAD_BOARD_LEAD_CREATE',
					'LEAD_BOARD_LEAD_READ',
					'LEAD_BOARD_LEAD_UPDATE',
					'LEAD_BOARD_LEAD_DELETE',
					'KANBAN_BOARD_CREATE',
					'KANBAN_BOARD_READ',
					'KANBAN_BOARD_UPDATE',
					'KANBAN_BOARD_DELETE',
					// Education — full control
					'COURSE_CREATE',
					'COURSE_READ',
					'COURSE_UPDATE',
					'COURSE_DELETE',
					'GROUP_CREATE',
					'GROUP_READ',
					'GROUP_UPDATE',
					'GROUP_DELETE',
					'STUDENT_CREATE',
					'STUDENT_READ',
					'STUDENT_UPDATE',
					'STUDENT_DELETE',
					// Staff — full control
					'STAFF_CREATE',
					'STAFF_READ',
					'STAFF_UPDATE',
					'STAFF_DELETE',
					// Finance — read only
					'CASH_DESK_READ',
					'TRANSACTIONS_READ',
					'SALARY_READ',
					// Organization settings — view + edit
					'GENERAL_SETTING_READ',
					'GENERAL_SETTING_UPDATE',
					// Reports
					'FINANCE_REPORTS_READ',
					'STUDENT_REPORTS_READ',
					'LEADBOARD_REPORTS_READ',
				],
			},
			{
				id: 'analyst',
				category: 'analytics' as TemplateCategoryId,
				name: t('Statistik'),
				description: t(
					"Faqat o'qish: barcha hisobotlar, talaba/guruh/xodim ma'lumotlari",
				),
				checkedPermissions: [
					'DASHBOARD_READ',
					'LEADBOARD_REPORTS_READ',
					'STUDENT_REPORTS_READ',
					'FINANCE_REPORTS_READ',
					'STUDENT_READ',
					'GROUP_READ',
					'STAFF_READ',
					'KANBAN_BOARD_READ',
					// General settings — view + edit
					'GENERAL_SETTING_READ',
					'GENERAL_SETTING_UPDATE',
				],
			},
			{
				id: 'integration-admin',
				category: 'tech' as TemplateCategoryId,
				name: t('Integratsiya boshqaruvchisi'),
				description: t(
					"Integratsiyalarni to'liq boshqarish va umumiy sozlamalarni tahrirlash",
				),
				checkedPermissions: [
					'INTEGRATIONS_CREATE',
					'KANBAN_BOARD_READ',
					'INTEGRATIONS_READ',
					'INTEGRATIONS_UPDATE',
					'INTEGRATIONS_DELETE',
					'GENERAL_SETTING_READ',
					'GENERAL_SETTING_UPDATE',
					'DASHBOARD_READ',
				],
			},
		],
		[t],
	);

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

	const handleManualGroupByCheckingPermissions = useCallback(
		(checkedPermissions: string[]) => {
			if (permissionLookup.size === 0) return;

			const permissionIds = Array.from(
				new Set(
					checkedPermissions.flatMap((name) => permissionLookup.get(name) ?? []),
				),
			);

			if (permissionIds.length === 0) return;

			const currentPermissions = form.getValues('permissions') || [];
			const allAlreadyChecked = permissionIds.every((id) =>
				currentPermissions.includes(id),
			);

			const newPermissions = allAlreadyChecked
				? currentPermissions.filter((id) => !permissionIds.includes(id))
				: [...new Set([...currentPermissions, ...permissionIds])];

			form.setValue('permissions', newPermissions, { shouldDirty: true });
		},
		[form, permissionLookup],
	);

	const breadcrumbItems = useMemo(
		() => [
			{ title: t('Rollar'), link: '/roles' },
			{
				title: params?.id ? t('Rolni tahrirlash') : t("Rol qo'shish"),
				link: window.location.pathname,
			},
		],
		[params?.id, t],
	);

	// Each label calls `t(...)` with a literal string so the i18next extractor
	// can statically detect every translation key.
	const permissionTableHeads = useMemo(
		() => [
			{ id: 'all', label: t('Hammasi') },
			{ id: 'create', label: t('Yaratish') },
			{ id: 'read', label: t("Ko'rish") },
			{ id: 'update', label: t('Tahrirlash') },
			{ id: 'delete', label: t("O'chirish") },
			{ id: 'do', label: t('Bajarish') },
		],
		[t],
	);

	// Localised category headings — same `t(...)` extraction rule.
	const templateCategoryLabels = useMemo<Record<TemplateCategoryId, string>>(
		() => ({
			education: t("Ta'lim"),
			sales: t('Sotuv'),
			finance: t('Moliya'),
			operations: t('Operatsiya'),
			analytics: t('Hisobot'),
			tech: t('Texnik'),
		}),
		[t],
	);

	// Group the flat template array by category, preserving the canonical order.
	const groupedTemplates = useMemo(() => {
		const byCategory = new Map<
			TemplateCategoryId,
			typeof manualPermissionCheckers
		>();
		for (const tpl of manualPermissionCheckers) {
			const arr = byCategory.get(tpl.category) ?? [];
			arr.push(tpl);
			byCategory.set(tpl.category, arr);
		}
		return TEMPLATE_CATEGORY_ORDER.map(({ id, icon }) => ({
			id,
			icon,
			label: templateCategoryLabels[id],
			items: byCategory.get(id) ?? [],
		})).filter((category) => category.items.length > 0);
	}, [manualPermissionCheckers, templateCategoryLabels]);

	// Live counter: total available leaf permissions across the whole tree.
	const totalPermissionCount = useMemo(() => {
		let count = 0;
		permissions?.forEach((g) =>
			g.children?.forEach((s) => {
				count += s.children?.length ?? 0;
			}),
		);
		return count;
	}, [permissions]);

	// Subscribe to the form's permissions array so the counter and template
	// "active" rings update on every checkbox flip without re-rendering rows.
	const watchedPermissionIds = useWatch({ control, name: 'permissions' }) ?? [];
	const watchedPermissionsSet = useMemo(
		() => new Set(watchedPermissionIds as string[]),
		[watchedPermissionIds],
	);
	const selectedCount = watchedPermissionIds.length;
	const selectedPercent =
		totalPermissionCount > 0
			? Math.round((selectedCount / totalPermissionCount) * 100)
			: 0;

	// Active = every cascaded permission of this template is currently checked.
	const isTemplateActive = useCallback(
		(checkedPermissions: string[]) => {
			if (permissionLookup.size === 0) return false;
			const cascadeIds = checkedPermissions.flatMap(
				(name) => permissionLookup.get(name) ?? [],
			);
			if (cascadeIds.length === 0) return false;
			return cascadeIds.every((id) => watchedPermissionsSet.has(id));
		},
		[permissionLookup, watchedPermissionsSet],
	);

	if (roleLoading || permissionsLoading) {
		return <FullScreenLoader />;
	}

	return (
		<div className="flex flex-1 flex-col overflow-hidden">
			<div className="mx-4 my-4">
				<DynamicBreadcrumbs items={breadcrumbItems} />
			</div>
			<div className="flex items-center justify-between border-b px-4 py-3">
				<h1 className="font-medium text-lg">
					{params?.id ? t('Rolni tahrirlash') : t("Rol qo'shish")}
				</h1>
				<Button
					type="button"
					disabled={!form.formState?.isDirty}
					variant="outline"
					size="sm"
					onClick={() =>
						// Explicitly clear all fields. A bare form.reset() restores
						// defaultValues, which in edit mode are the loaded role's
						// permissions — so it wouldn't actually clear active ones.
						form.reset({ name: '', description: '', permissions: [] })
					}
				>
					{t('Tozalash')}
				</Button>
			</div>
			<Form {...form}>
				<form
					onSubmit={handleSubmit(onSubmit)}
					className="flex flex-1 flex-col overflow-hidden"
				>
					<div className="flex-1 overflow-y-auto">
						<FormSection label={t('Nomi')}>
							<FormInput
								control={control}
								name="name"
								isRequired
								placeholder={t('Nomi')}
							/>
						</FormSection>

						<FormSection label={t('Tavsif')}>
							<FormField
								name="description"
								render={({ field }) => (
									<FormItem className="w-full">
										<FormControl>
											<Textarea {...field} placeholder={t('Rol tavsifini kiriting')} />
										</FormControl>
									</FormItem>
								)}
							/>
						</FormSection>

						<Separator />

						{permissions?.length ? (
							<div className="p-4">
								<div className="mb-3 flex items-baseline justify-between gap-2 flex-wrap">
									<p className="text-sm font-medium text-foreground">
										{t('Tayyor shablonlar')}
									</p>
									<p className="text-xs text-muted-foreground">
										{t(
											"Bo'limni tanlash uchun ustiga bosing — ruxsatlar avtomatik belgilanadi",
										)}
									</p>
								</div>
								<div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
									{groupedTemplates.map((category) => {
										const Icon = category.icon;
										return (
											<div
												key={category.id}
												className="rounded-lg border border-border/70 bg-muted/20 p-3"
											>
												<div className="mb-2 flex items-center gap-1.5">
													<Icon className="h-3.5 w-3.5 text-muted-foreground" />
													<span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground">
														{category.label}
													</span>
												</div>
												<div className="flex flex-wrap gap-1.5">
													{category.items.map((item) => {
														const active = isTemplateActive(item.checkedPermissions);
														return (
															<DynamicTooltip
																key={item.id}
																content={
																	<p className="max-w-xs text-xs leading-relaxed">
																		{item.description}
																	</p>
																}
																side="bottom"
																align="center"
																withArrow
															>
																<Button
																	type="button"
																	variant={active ? 'default' : 'outline'}
																	size="sm"
																	disabled={!permissions?.length}
																	onClick={() =>
																		handleManualGroupByCheckingPermissions(
																			item.checkedPermissions,
																		)
																	}
																	className="gap-1.5 transition-all"
																>
																	<span>{item.name}</span>
																	<span
																		className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium tabular-nums ${
																			active
																				? 'bg-primary-foreground/20 text-primary-foreground'
																				: 'bg-foreground/10 text-foreground/70'
																		}`}
																	>
																		{item.checkedPermissions.length}
																	</span>
																</Button>
															</DynamicTooltip>
														);
													})}
												</div>
											</div>
										);
									})}
								</div>
							</div>
						) : null}

						<Card className="mt-4">
							<CardHeader className="pb-3">
								<div className="flex flex-wrap items-center justify-between gap-3">
									<CardTitle className="text-base">{t('Ruxsatlar')}</CardTitle>
									{permissions?.length ? (
										<div className="flex items-center gap-3">
											<span className="text-xs tabular-nums text-muted-foreground">
												<span className="font-semibold text-foreground">
													{selectedCount}
												</span>
												{' / '}
												{totalPermissionCount} {t('tanlangan')}
											</span>
											<div
												className="h-1.5 w-32 overflow-hidden rounded-full bg-muted"
												role="progressbar"
												aria-valuenow={selectedPercent}
												aria-valuemin={0}
												aria-valuemax={100}
											>
												<div
													className="h-full rounded-full bg-primary transition-all duration-300 ease-out"
													style={{ width: `${selectedPercent}%` }}
												/>
											</div>
										</div>
									) : null}
								</div>
							</CardHeader>
							<CardContent className="p-0">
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
									<div className="relative">
										<table className="w-full border-separate border-spacing-0">
											<TableHeader className="h-14">
												<TableRow className="border text-center">
													<TableHead
														className={`sticky top-0 z-10 bg-background min-w-48 pl-4 md:w-1/2 text-base font-semibold border-b-2 border-border`}
													>
														<p className="pl-4">{t('Amallar')}</p>
													</TableHead>
													{permissionTableHeads.map((col) => (
														<TableHead key={col.id} className={STICKY_TH_CLASS}>
															{col.label}
														</TableHead>
													))}
												</TableRow>
											</TableHeader>
											<TableBody>
												{permissions?.map((item) => (
													<Fragment key={item.id}>
														<TableRow className="bg-muted/50">
															<TableCell className="py-3 pl-4" colSpan={7}>
																<div className="flex items-center gap-2">
																	<GraduationCap
																		width={ACTIONS_ICON_SIZE * 1.5}
																		height={ACTIONS_ICON_SIZE * 1.5}
																		color="#6941C6"
																	/>
																	<p className="truncate font-medium lg:text-base text-sm">
																		{translate(item, 'name')}
																	</p>
																</div>
															</TableCell>
														</TableRow>
														{item?.children?.map((child: PermissionEntity) => (
															<PermissionGroupRow key={child.id} item={child} />
														))}
													</Fragment>
												))}
											</TableBody>
										</table>
									</div>
								)}
							</CardContent>
						</Card>
					</div>
					<RoleActionButtons
						isPending={createMutation.isPending || patchMutation.isPending}
					/>
				</form>
			</Form>
		</div>
	);
}
