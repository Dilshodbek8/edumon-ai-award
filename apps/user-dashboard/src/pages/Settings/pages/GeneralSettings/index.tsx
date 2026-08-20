import {
	handleApiError,
	PermissionAction,
	PermissionType,
	useCurrencyControllerFindAll,
	useOrganizationControllerGetAllBranchesByOrgId,
	useOrganizationPolicyControllerCreate,
	useOrganizationPolicyControllerFindOneByOrgId,
	useOrganizationPolicyControllerUpdate,
} from '@esm-front/shared';
import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	Button,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FullScreenLoader,
	Input,
	NumberInput,
	ReactSelect,
	Switch,
	ToggleBranchSelection,
} from '@esm-front/shared-ui';
import type { OrganizationPolicyEntity } from '@esm-front/shared';
import type { CurrencyEntity, TBranch } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import PermissionChecker from '@user-dashboard/components/permission-handler/permissionChecker';
import { queryClient } from '@user-dashboard/main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { useEffect, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { type GeneralSchemaType, generalSettingsSchema } from './schema';

interface SectionProps {
	title: string;
	description?: string;
	children: ReactNode;
}

function Section({ title, description, children }: SectionProps) {
	return (
		<section className="rounded-xl border border-border/60 bg-card/40 p-5 backdrop-blur-sm">
			<header className="mb-4 flex flex-col gap-1">
				<h3 className="text-sm font-semibold uppercase tracking-[0.06em] text-primary">
					{title}
				</h3>
				{description && (
					<p className="text-xs text-muted-foreground">{description}</p>
				)}
			</header>
			<div className="flex flex-col gap-4">{children}</div>
		</section>
	);
}

const WORKING_DAY_OPTIONS = [
	{ value: 'MONDAY', labelKey: 'Du' },
	{ value: 'TUESDAY', labelKey: 'Se' },
	{ value: 'WEDNESDAY', labelKey: 'Chor' },
	{ value: 'THURSDAY', labelKey: 'Pay' },
	{ value: 'FRIDAY', labelKey: 'Ju' },
	{ value: 'SATURDAY', labelKey: 'Sha' },
	{ value: 'SUNDAY', labelKey: 'Yak' },
] as const;

interface SwitchRowProps {
	label: string;
	hint?: string;
	checked?: boolean;
	disabled?: boolean;
	onCheckedChange: (value: boolean) => void;
	id: string;
}

function SwitchRow({
	label,
	hint,
	checked,
	disabled,
	onCheckedChange,
	id,
}: SwitchRowProps) {
	return (
		<div className="flex items-start justify-between gap-6 rounded-lg border border-border/40 bg-background/60 px-4 py-3">
			<label htmlFor={id} className="flex flex-col gap-0.5">
				<span className="text-sm font-medium text-foreground">{label}</span>
				{hint && <span className="text-xs text-muted-foreground">{hint}</span>}
			</label>
			<Switch
				id={id}
				checked={!!checked}
				onCheckedChange={onCheckedChange}
				disabled={disabled}
			/>
		</div>
	);
}

export default function GeneralSettings() {
	const { t } = useTranslation();
	const { userData } = useUserStore();

	const canUpdate = PermissionChecker({
		action: PermissionAction.UPDATE,
		type: PermissionType.GENERAL_SETTING,
	});

	const { data: policy, isLoading: isLoadingPolicy } =
		useOrganizationPolicyControllerFindOneByOrgId<OrganizationPolicyEntity>(
			userData?.active_org_id!,
			{ query: { enabled: !!userData?.active_org_id } },
		);

	const {
		data: branchData,
		isLoading: isLoadingBranches,
		refetch: refetchBranches,
	} = useOrganizationControllerGetAllBranchesByOrgId<Array<TBranch>>(
		userData?.active_org_id as string,
		{
			query: {
				enabled: !!userData?.active_org_id,
				queryKey: ['branches', { orgId: userData?.active_org_id }],
			},
		},
	);
	const branchOptions = useCreateSelectOptions(branchData, {
		labelKey: 'name',
		valueKey: 'id',
	});

	const { data: currencyData, isLoading: isLoadingCurrency } =
		useCurrencyControllerFindAll<Array<CurrencyEntity>>();
	const currencyOptions = useCreateSelectOptions(currencyData, {
		labelKey: 'currency_name_uz',
		valueKey: 'currency_code',
	});

	const form = useForm<GeneralSchemaType>({
		resolver: zodResolver(generalSettingsSchema(t, !!userData?.isBusinessOwner)),
		mode: 'onChange',
		defaultValues: {
			branches: [userData?.active_branch_id as string],
			is_student_payment_deduction_affects_teacher_salary: false,
		},
	});

	const {
		control,
		handleSubmit,
		reset,
		formState: { isDirty },
	} = form;

	useEffect(() => {
		const defaultBranches = branchData?.map((b) => b.id) ?? [];
		if (policy) {
			reset({
				branches: defaultBranches,
				currency_code: policy.currency_code,
				is_student_payment_deduction_affects_teacher_salary:
					policy.is_student_payment_deduction_affects_teacher_salary,
				is_student_telegram_connection_required:
					policy.is_student_telegram_connection_required,
				is_staff_telegram_connection_required:
					policy.is_staff_telegram_connection_required,
				is_student_eligible_to_use_ai_in_resources_section:
					policy.is_student_eligible_to_use_ai_in_resources_section,
				is_attendance_by_working_hours: policy.is_attendance_by_working_hours,
				work_start_time: policy.work_start_time ?? undefined,
				work_end_time: policy.work_end_time ?? undefined,
				working_days: policy.working_days ?? [],
				daily_work_hours: Number(policy.daily_work_hours) || 8,
			});
		} else {
			reset({ branches: defaultBranches });
		}
	}, [policy, branchData, reset]);

	const updateMutation = useOrganizationPolicyControllerUpdate();
	const createMutation = useOrganizationPolicyControllerCreate();
	const isSaving = updateMutation.isPending || createMutation.isPending;

	const onSubmit = (formData: GeneralSchemaType) => {
		const payload = {
			org_id: userData?.active_org_id!,
			branches: formData.branches?.length
				? formData.branches
				: [userData?.active_branch_id as string],
			currency_code: formData.currency_code!,
			is_student_payment_deduction_affects_teacher_salary:
				!!formData.is_student_payment_deduction_affects_teacher_salary,
			is_student_telegram_connection_required:
				!!formData.is_student_telegram_connection_required,
			is_staff_telegram_connection_required:
				!!formData.is_staff_telegram_connection_required,
			is_student_eligible_to_use_ai_in_resources_section:
				!!formData.is_student_eligible_to_use_ai_in_resources_section,
			is_attendance_by_working_hours: !!formData.is_attendance_by_working_hours,
			work_start_time: formData.work_start_time,
			work_end_time: formData.work_end_time,
			working_days: formData.working_days ?? [],
			daily_work_hours: formData.daily_work_hours ?? 8,
		};

		const onSuccess = (message: string) => {
			queryClient.invalidateQueries({ queryKey: ['organization-policy'] });
			toast.success(message);
		};

		if (policy?.id) {
			updateMutation.mutate(
				{ id: policy.id, data: payload },
				{
					onSuccess: () => onSuccess(t('Muvaffaqiyatli yangilandi')),
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			createMutation.mutate(
				{ data: payload },
				{
					onSuccess: () => onSuccess(t('Muvaffaqiyatli yaratildi')),
					onError: (err) => handleApiError(err),
				},
			);
		}
	};

	if (isLoadingPolicy) {
		return <FullScreenLoader />;
	}

	const lastUpdatedLabel = policy?.updated_at
		? `${t('Yangilangan')}: ${formatDateLocal(policy.updated_at)}`
		: t('Hali sozlanmagan');

	return (
		<Form {...form}>
			<form
				autoComplete="off"
				onSubmit={handleSubmit(onSubmit)}
				className="flex flex-col gap-5"
			>
				<header className="flex flex-wrap items-center justify-between gap-3">
					<div className="flex flex-col gap-1">
						<h2 className="text-xl font-semibold text-foreground">
							{t('Tashkilot sozlamalari')}
						</h2>
						<p className="text-xs text-muted-foreground">
							{t('Tashkilotning umumiy ish jarayonini boshqaruvchi parametrlar')}
						</p>
					</div>
					<span
						className={
							'inline-flex items-center rounded-full border border-border/60 bg-background/60 px-3 py-1 text-xs text-muted-foreground'
						}
						aria-live="polite"
					>
						{isDirty ? t("O'zgarishlar saqlanmagan") : lastUpdatedLabel}
					</span>
				</header>

				<Section
					title={t('Tashkilot')}
					description={t('Asosiy tashkiliy parametrlar')}
				>
					<FormField
						control={control}
						name="currency_code"
						render={({ field }) => (
							<FormItem>
								<FormLabel htmlFor="currency_code">{t('Valyuta')}</FormLabel>
								<FormControl>
									<ReactSelect
										{...field}
										options={currencyOptions}
										isLoading={isLoadingCurrency}
										isClearable={false}
										isSearchable={false}
										placeholder={t('Valyutani tanlang')}
										isDisabled={!canUpdate}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						control={control}
						name="branches"
						render={({ field }) => (
							<FormItem>
								<FormLabel isRequired>{t('Filiallarni tanlang')}</FormLabel>
								<FormControl>
									<ReactSelect
										{...field}
										options={branchOptions}
										placeholder={t('Filiallarini tanlang')}
										isLoading={isLoadingBranches}
										createURL="/branches"
										isClearable
										refetchAfterRedirect={refetchBranches}
										isMulti
										isDisabled
									/>
								</FormControl>
								<ToggleBranchSelection disabled field={field} options={branchOptions} />
								<FormMessage />
							</FormItem>
						)}
					/>
				</Section>

				<Section
					title={t('Davomat')}
					description={t('Ish vaqti va davomat hisobi')}
				>
					<FormField
						control={control}
						name="is_attendance_by_working_hours"
						render={({ field }) => (
							<SwitchRow
								id={field.name}
								label={t('Davomat ish vaqti asosida')}
								hint={t(
									"Yoqilgan — xodimlar check-in/check-out qiladi: soatlik maosh ish vaqti oralig'iga kesib hisoblanadi, kech kelganlar LATE, kelmaganlar ABSENT belgilanadi. O'chirilgan — davomat yuritilmaydi: soatlik xodimlarga ish kunlari bo'yicha to'liq norma (stavka hisobida) avtomatik hisoblanadi.",
								)}
								checked={field.value}
								onCheckedChange={field.onChange}
								disabled={!canUpdate}
							/>
						)}
					/>
					<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
						<FormField
							control={control}
							name="work_start_time"
							render={({ field }) => (
								<FormItem>
									<FormLabel htmlFor="work_start_time">
										{t('Ish boshlanish vaqti')}
									</FormLabel>
									<FormControl>
										<Input
											{...field}
											type="time"
											placeholder="09:00"
											disabled={!canUpdate}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={control}
							name="work_end_time"
							render={({ field }) => (
								<FormItem>
									<FormLabel htmlFor="work_end_time">{t('Ish tugash vaqti')}</FormLabel>
									<FormControl>
										<Input
											{...field}
											type="time"
											placeholder="18:00"
											disabled={!canUpdate}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={control}
							name="daily_work_hours"
							render={({ field }) => (
								<FormItem>
									<FormLabel
										htmlFor="daily_work_hours"
										hint={t(
											"1 ish kuni necha soat deb hisoblanadi (tushlik chiqarilgan holda). Soatlik xodimlarning oylik normasi, taxminiy maosh va bayram/norma kreditlari shu qiymatdan hisoblanadi — ish vaqti oralig'i esa faqat keldi-ketti soatlarini kesish uchun ishlatiladi.",
										)}
									>
										{t('1 kunlik ish soati (norma)')}
									</FormLabel>
									<FormControl>
										<NumberInput
											id="daily_work_hours"
											value={field.value ?? undefined}
											min={1}
											max={24}
											decimalScale={2}
											placeholder="8"
											suffix={t('soat')}
											disabled={!canUpdate}
											onValueChange={(value) => field.onChange(value ?? null)}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>
					<FormField
						control={control}
						name="working_days"
						render={({ field }) => (
							<FormItem>
								<FormLabel
									hint={t(
										'Ish kunlari davomat (kelmaganlik belgilash) va soatlik xodimlarning oylik normasini aniqlashda ishlatiladi.',
									)}
								>
									{t('Ish kunlari')}
								</FormLabel>
								<FormControl>
									<div className="flex flex-wrap gap-1.5">
										{WORKING_DAY_OPTIONS.map((day) => {
											const selected = field.value?.includes(day.value) ?? false;
											return (
												<button
													key={day.value}
													type="button"
													disabled={!canUpdate}
													className={`rounded-md border px-2.5 py-1 text-sm transition-colors ${
														selected
															? 'border-primary bg-primary/10 font-medium text-primary'
															: 'border-input text-muted-foreground hover:bg-accent'
													} disabled:cursor-not-allowed disabled:opacity-50`}
													onClick={() =>
														field.onChange(
															selected
																? (field.value ?? []).filter((token) => token !== day.value)
																: [...(field.value ?? []), day.value],
														)
													}
												>
													{t(day.labelKey)}
												</button>
											);
										})}
									</div>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</Section>

				<Section
					title={t('Telegram ulanishi')}
					description={t('Foydalanuvchilar uchun Telegram talablari')}
				>
					<FormField
						control={control}
						name="is_staff_telegram_connection_required"
						render={({ field }) => (
							<SwitchRow
								id={field.name}
								label={t('Xodimlardan telegram ulanish talab qilinadi')}
								checked={field.value}
								onCheckedChange={field.onChange}
								disabled={!canUpdate}
							/>
						)}
					/>
					<FormField
						control={control}
						name="is_student_telegram_connection_required"
						render={({ field }) => (
							<SwitchRow
								id={field.name}
								label={t('Talabalar uchun telegram ulanish talab qilinadi')}
								checked={field.value}
								onCheckedChange={field.onChange}
								disabled={!canUpdate}
							/>
						)}
					/>
				</Section>

				<Section
					title={t('Maosh va to‘lovlar')}
					description={t('To‘lovlarning maoshga ta‘siri')}
				>
					<FormField
						control={control}
						name="is_student_payment_deduction_affects_teacher_salary"
						render={({ field }) => (
							<SwitchRow
								id={field.name}
								label={t("Talaba chegirmasi oylik o'qituvchi maoshiga tasir qiladimi")}
								checked={field.value}
								onCheckedChange={field.onChange}
								disabled={!canUpdate}
							/>
						)}
					/>
				</Section>

				<Section
					title={t('Sun‘iy intellekt')}
					description={t('Talabalar uchun AI imkoniyatlari')}
				>
					<FormField
						control={control}
						name="is_student_eligible_to_use_ai_in_resources_section"
						render={({ field }) => (
							<SwitchRow
								id={field.name}
								label={t('Talabalar resurslar bo‘limida AI dan foydalana olsin')}
								checked={field.value}
								onCheckedChange={field.onChange}
								disabled={!canUpdate}
							/>
						)}
					/>
				</Section>

				{canUpdate && (
					<div className="sticky bottom-0 -mx-3 mt-2 flex items-center justify-end gap-3 border-t border-border/60 bg-background/80 px-3 py-3 backdrop-blur-md">
						<Button
							type="button"
							variant="outline"
							disabled={!isDirty || isSaving}
							onClick={() => reset()}
						>
							{t('Bekor qilish')}
						</Button>
						<Button type="submit" loading={isSaving} disabled={!isDirty}>
							{t('Saqlash')}
						</Button>
					</div>
				)}
			</form>
		</Form>
	);
}
