import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FormNumberInput,
	HintCoverInfo,
	NumberInput,
	RadioGroup,
	RadioGroupItem,
	ReactSelect,
} from '@esm-front/shared-ui';
import { useOrganizationPolicyControllerFindOneByOrgId } from '@esm-front/shared';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import useUserStore from '../../../../../store/useUserDataStore';
import type { StaffFormSchemaType } from '../../../_schema';
import {
	StaffSalaryCalculationType,
	HourlyCalculationMethod,
} from '../../../enums';
import { useEffect, useMemo } from 'react';

interface Props {
	index: number;
	isTeacher: boolean;
}

// Narrow view of OrganizationPolicyEntity — only the work-window fields the
// estimate needs.
type OrgPolicyWorkWindow = {
	work_start_time?: string | null;
	work_end_time?: string | null;
	working_days?: string[];
	daily_work_hours?: number | string | null;
};

const AVERAGE_WEEKS_PER_MONTH = 4.33;

export const StaffSalaryCheck = ({ index, isTeacher }: Props) => {
	const { t } = useTranslation();
	const { control, setValue } = useFormContext<StaffFormSchemaType>();
	const { userData } = useUserStore();

	const organization = useWatch({
		control,
		name: `user_working_organizations.${index}`,
	});

	const { data: orgPolicy } =
		useOrganizationPolicyControllerFindOneByOrgId<OrgPolicyWorkWindow>(
			userData?.active_org_id as string,
			{ query: { enabled: !!userData?.active_org_id } },
		);

	// Org work window + daily norm. The window is what actual clock time gets
	// clipped against; the norm (daily_work_hours, default 8 — lunch excluded)
	// is what estimates and credits are computed from.
	const workWindow = useMemo(() => {
		const start = orgPolicy?.work_start_time;
		const end = orgPolicy?.work_end_time;
		if (!start || !end) return null;
		const [startHour, startMinute] = start.split(':').map(Number);
		const [endHour, endMinute] = end.split(':').map(Number);
		const windowSpan =
			(endHour * 60 + endMinute - (startHour * 60 + startMinute)) / 60;
		if (!Number.isFinite(windowSpan) || windowSpan <= 0) return null;
		const normHours = Number(orgPolicy?.daily_work_hours);
		return {
			start,
			end,
			dailyHours: Number.isFinite(normHours) && normHours > 0 ? normHours : 8,
			daysPerWeek: orgPolicy?.working_days?.length || 6,
		};
	}, [orgPolicy]);

	const isAttendanceMethod =
		organization?.hourly_calculation_method ===
		HourlyCalculationMethod.BY_ATTENDANCE_HOURS;
	const stavka = Number(organization?.employment_rate) || 1;
	const monthlyNormHours = workWindow
		? Math.round(
				workWindow.dailyHours *
					workWindow.daysPerWeek *
					AVERAGE_WEEKS_PER_MONTH *
					stavka,
			)
		: 0;
	const estimatedMonthlySalary =
		monthlyNormHours * (Number(organization?.hourly_rate) || 0);

	const hourlyCalculationMethodOptions = useMemo(
		() =>
			[
				isTeacher && {
					label: t("Dars soatlariga ko'ra"),
					value: HourlyCalculationMethod.BY_TEACHING_HOURS,
				},
				{
					label: t("Davomat soatlariga ko'ra"),
					value: HourlyCalculationMethod.BY_ATTENDANCE_HOURS,
					// Pays from clocked hours clipped to the org work window —
					// without a configured window there is no norm to pay against.
					isDisabled: !workWindow,
				},
			].filter(Boolean) as Array<{
				label: string;
				value: string;
				isDisabled?: boolean;
			}>,
		[t, isTeacher, workWindow],
	);

	useEffect(() => {
		if (isTeacher) return;

		const type = organization?.salary_calculation_type;
		if (
			type === StaffSalaryCalculationType.PERCENTAGE_FROM_STUDENT ||
			type === StaffSalaryCalculationType.FIXED_PER_STUDENT_MONTHLY
		) {
			setValue(
				`user_working_organizations.${index}.salary_calculation_type`,
				StaffSalaryCalculationType.FIXED_SALARY,
				{ shouldValidate: true, shouldDirty: true },
			);
			setValue(`user_working_organizations.${index}.salary_percentage`, null, {
				shouldDirty: true,
			});
			setValue(
				`user_working_organizations.${index}.salary_for_each_student_monthly`,
				null,
				{ shouldDirty: true },
			);
		}

		if (
			organization?.hourly_calculation_method ===
			HourlyCalculationMethod.BY_TEACHING_HOURS
		) {
			setValue(
				`user_working_organizations.${index}.hourly_calculation_method`,
				HourlyCalculationMethod.BY_ATTENDANCE_HOURS,
				{ shouldValidate: true, shouldDirty: true },
			);
		}
	}, [
		isTeacher,
		index,
		organization?.salary_calculation_type,
		organization?.hourly_calculation_method,
		setValue,
	]);

	return (
		<div className="w-full">
			<div className="flex items-center gap-2 py-2">
				<label htmlFor="salary_calculation_type" className="text-sm">
					{t('Maosh turi')}
				</label>
				<HintCoverInfo
					suggestText={t(
						"Agar har bir guruh bo'yicha o'zgaruvchan maosh belgilangan bo'lsa, o'qituvchini guruhga biriktirish jarayonida tanlangan maosh turi keyinchalik maoshni hisoblashda qo'llaniladi.",
					)}
				/>
			</div>
			<FormField
				control={control}
				name={`user_working_organizations.${index}.salary_calculation_type`}
				render={({ field }) => (
					<FormItem className="mb-3 flex w-full flex-col space-y-3">
						<FormControl>
							<RadioGroup
								onValueChange={field.onChange}
								defaultValue={field.value!}
								className="grid grid-cols-1 gap-2 md:grid-cols-2"
							>
								<FormItem className="flex w-full items-center gap-1 space-y-1">
									<FormControl>
										<RadioGroupItem value={StaffSalaryCalculationType.FIXED_SALARY} />
									</FormControl>
									<FormLabel className="font-normal">{t("Qat'iy maosh")}</FormLabel>
								</FormItem>
								{isTeacher && (
									<>
										<FormItem className="flex w-full items-center gap-1 space-y-1">
											<FormControl>
												<RadioGroupItem
													value={StaffSalaryCalculationType.PERCENTAGE_FROM_STUDENT}
												/>
											</FormControl>
											<FormLabel className="font-normal">
												{t("Talabaning to'lovidan foiz hisoblanadi")}
											</FormLabel>
										</FormItem>
										<FormItem className="flex w-full items-center gap-1 space-y-1">
											<FormControl>
												<RadioGroupItem
													value={StaffSalaryCalculationType.FIXED_PER_STUDENT_MONTHLY}
												/>
											</FormControl>
											<FormLabel className="font-normal">
												{t("Har bir talabaning to'lovidan belgilangan maosh")}
											</FormLabel>
										</FormItem>
									</>
								)}
								<FormItem className="flex w-full items-center gap-1 space-y-1">
									<FormControl>
										<RadioGroupItem value={StaffSalaryCalculationType.HOURLY_RATE} />
									</FormControl>
									<FormLabel className="font-normal">
										{t("Soatlik tarif bo'yicha")}
									</FormLabel>
								</FormItem>
							</RadioGroup>
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>
			<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
				{organization?.salary_calculation_type ===
					StaffSalaryCalculationType.FIXED_SALARY && (
					<FormNumberInput
						control={control}
						name={`user_working_organizations.${index}.fixed_salary`}
						suffix={t("so'm")}
						label={t('Maosh')}
						thousandSeparator=" "
						placeholder={t('Maosh miqdorini kiriting')}
						containerClassName="w-full"
					/>
				)}

				{organization?.salary_calculation_type ===
					StaffSalaryCalculationType.PERCENTAGE_FROM_STUDENT && (
					<FormNumberInput
						control={control}
						name={`user_working_organizations.${index}.salary_percentage`}
						suffix="%"
						label={t('Oylik foiz')}
						placeholder={t('Oylik foizni kiriting')}
						thousandSeparator=" "
						containerClassName="w-full"
					/>
				)}

				{organization?.salary_calculation_type ===
					StaffSalaryCalculationType.FIXED_PER_STUDENT_MONTHLY && (
					<FormNumberInput
						control={control}
						name={`user_working_organizations.${index}.salary_for_each_student_monthly`}
						suffix="so'm"
						label={t('Har oy uchun maqbul maosh')}
						placeholder={t('Maoshni kiriting')}
						thousandSeparator=" "
						containerClassName="w-full"
					/>
				)}

				{organization?.salary_calculation_type ===
					StaffSalaryCalculationType.HOURLY_RATE && (
					<>
						<FormField
							control={control}
							name={`user_working_organizations.${index}.hourly_calculation_method`}
							render={({ field }) => (
								<FormItem className="w-full space-y-1">
									<div className="flex items-center gap-2">
										<FormLabel isRequired>{t('Hisoblash usuli')}</FormLabel>
										<HintCoverInfo>
											<p>
												{t(
													"Dars soatlariga ko'ra — o'qituvchiga dars bergan soatlari uchun to'lanadi.",
												)}
											</p>
											<p className="mt-2">
												{t(
													"Davomat soatlariga ko'ra — xodimga qayd etilgan check-in/check-out soatlari uchun to'lanadi. Soatlar tashkilotning ish vaqti oralig'iga kesib hisoblanadi: kech kelish va erta ketish ayiriladi, ish vaqtidan tashqari vaqt hisoblanmaydi. Soatlarni maosh hisoblash sahifasida qo'lda kiritish ham mumkin.",
												)}
											</p>
											<p className="mt-2">
												{t(
													"Stavka — bandlik koeffitsiyenti: 1 — to'liq, 0.5 — yarim, 0.25 — chorak stavka. U faqat kutilayotgan oylik normaga ta'sir qiladi — maosh har doim haqiqiy ishlagan soatlar uchun to'lanadi.",
												)}
											</p>
										</HintCoverInfo>
									</div>
									<FormControl>
										<ReactSelect
											onChange={field.onChange}
											value={field.value as string}
											isClearable={true}
											isSearchable={false}
											options={hourlyCalculationMethodOptions}
											placeholder={t('Hisoblash usulini tanlang')}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormNumberInput
							control={control}
							name={`user_working_organizations.${index}.hourly_rate`}
							suffix={t("so'm")}
							label={t('Soatlik tarif')}
							thousandSeparator=" "
							placeholder={t('Soatlik tarifni kiriting')}
							containerClassName="w-full"
							isRequired
						/>
						{isAttendanceMethod && (
							<FormNumberInput
								control={control}
								name={`user_working_organizations.${index}.employment_rate`}
								label={t('Stavka')}
								placeholder="1"
								decimalScale={2}
								containerClassName="w-full"
							/>
						)}
						{/* Converter, not a form field: typing an oklad derives hourly_rate
						    (oklad ÷ monthly norm). Only hourly_rate is stored. */}
						{isAttendanceMethod && workWindow && (
							<div className="w-full space-y-1">
								<div className="flex items-center gap-2">
									<label
										htmlFor={`oklad-converter-${index}`}
										className="font-medium text-sm"
									>
										{t('Oylik oklad orqali')}
									</label>
									<HintCoverInfo
										suggestText={t(
											"Istalgan oylik maoshni kiriting — soatlik tarif avtomatik hisoblanadi (oklad ÷ oylik norma). Haqiqiy oylik to'lov oyning ish kunlari soniga qarab ozgina farq qiladi; kafolatlangan oylik kerak bo'lsa, Qat'iy maosh turini tanlang.",
										)}
									/>
								</div>
								<NumberInput
									id={`oklad-converter-${index}`}
									thousandSeparator=" "
									placeholder={
										estimatedMonthlySalary > 0
											? new Intl.NumberFormat('ru-RU').format(estimatedMonthlySalary)
											: t('Oylik maoshni kiriting')
									}
									onValueChange={(oklad) => {
										if (!oklad || monthlyNormHours <= 0) return;
										setValue(
											`user_working_organizations.${index}.hourly_rate`,
											Math.round(oklad / monthlyNormHours),
											{ shouldValidate: true, shouldDirty: true },
										);
									}}
								/>
							</div>
						)}
					</>
				)}
			</div>
			{organization?.salary_calculation_type ===
				StaffSalaryCalculationType.HOURLY_RATE &&
				isAttendanceMethod &&
				(workWindow ? (
					<div className="mt-3 rounded-md border bg-muted/50 px-3 py-2 text-muted-foreground text-sm">
						<p>
							{t('Tashkilot ish vaqti')}: {workWindow.start}–{workWindow.end} ·{' '}
							{workWindow.dailyHours} {t('soat/kun')} · {workWindow.daysPerWeek}{' '}
							{t('kun/hafta')}
						</p>
						<p>
							{t('Oylik norma')}: ≈ {monthlyNormHours} {t('soat')}
							{stavka !== 1 && ` (${t('Stavka')} ${stavka})`}
						</p>
						{estimatedMonthlySalary > 0 && (
							<p className="font-medium text-foreground">
								{t('Taxminiy oylik maosh')}: ≈{' '}
								{new Intl.NumberFormat('ru-RU').format(estimatedMonthlySalary)}{' '}
								{t("so'm")}
							</p>
						)}
					</div>
				) : (
					<p className="mt-3 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-amber-800 text-sm dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
						{t(
							'Davomat usuli uchun avval Sozlamalarda tashkilot ish vaqtini belgilang.',
						)}{' '}
						<Link to="/settings?current=general" className="underline">
							{t("Sozlamalarga o'tish")}
						</Link>
					</p>
				))}
		</div>
	);
};
