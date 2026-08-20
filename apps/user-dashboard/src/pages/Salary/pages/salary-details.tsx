import {
	handleApiError,
	useOrganizationPolicyControllerFindOneByOrgId,
	useOrgStaffControllerGetOrgStaff,
	useSalaryControllerCalculateStaffSalary,
	useSalaryControllerCreateStaffSalary,
	useSalaryControllerGetStaffSalaryById,
	useSalaryControllerApproveSalary,
} from '@esm-front/shared';
import {
	customFetcherEsm,
	formatUtcCalendarDate,
	fromUtcCalendarDate,
} from '@esm-front/shared/utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
	Button,
	DataTable,
	DynamicBreadcrumbs,
	FlexibleDateRangePicker,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	Wrapper,
} from '@esm-front/shared-ui';
import { SalaryPaymentTypeEnum } from '@esm-front/shared/enum';
import type {
	SalaryCalculationResult,
	StaffType,
} from '@esm-front/shared/types';
import { getDefaultDateRange } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { AxiosError } from 'axios';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import useUserStore from '../../../store/useUserDataStore';
import { SalaryStaffSummaryCard } from '../components/salary-staff-summary-card';
import { PayrollControls } from '../components/payroll-controls';
import { PayrollSummaryStrip } from '../components/payroll-summary-strip';
import { SalaryLedgerJournal } from '../components/salary-ledger-journal';
import SalaryCalculationMobile from '../components/salary-calculation-mobile';
import { formatCurrency } from '@esm-front/shared/utils';
import { useSalaryDetailsCols } from '../hooks/use-salary-details-cols';
import { useSalaryStateMachine } from '../hooks/use-salary-state-machine';
import { parseAsString, useQueryState } from 'nuqs';
import { salaryCreateSchema, type SalarySampleTypeSchema } from '../schema';
import { PaySalaryModal } from '../components/pay-salary-modal';
import {
	StaffTabelDrawer,
	type TabelStaffInfo,
	type TabelWorkWindow,
	WEEKDAY_TOKENS,
} from '../components/staff-tabel-drawer';
import type { AttendanceStaffMeta } from '../hooks/use-salary-details-cols';

type PayrollStatus = 'DRAFT' | 'APPROVED' | 'PAID';

// Salary engine works in pure UTC (utcMonthStart/utcDayStart). The picker hands
// us a Date at local midnight — calling .toISOString() shifts it across the
// month boundary in non-UTC zones. These helpers map "the calendar day the
// user picked" to the UTC instant the backend expects.
const toUtcCalendarStart = (d?: Date): string | undefined =>
	d
		? new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString()
		: undefined;

const toUtcCalendarEnd = (d?: Date): string | undefined =>
	d
		? new Date(
				Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999),
			).toISOString()
		: undefined;

export default function SalaryDetails() {
	const { userData } = useUserStore();
	const { id: routeId } = useParams<{ id: string }>();
	const [from_date_param] = useQueryState('from_date', parseAsString);
	const [to_date_param] = useQueryState('to_date', parseAsString);
	const [action] = useQueryState('action', parseAsString);
	const { t } = useTranslation();
	const navigate = useNavigate();
	const queryClient = useQueryClient();

	// `/salary/create` is the new-period form. Anything else is an existing
	// record id — load it so the page reflects the stored payroll_status.
	const recordId = routeId && routeId !== 'create' ? routeId : null;
	const { data: existingRecord } = useSalaryControllerGetStaffSalaryById<{
		id: string;
		from_date: string;
		to_date: string;
		payroll_status: PayrollStatus;
	}>(recordId ?? '', {
		query: {
			enabled: !!recordId,
			queryKey: ['salary-record', recordId],
		},
	});

	const { from_date, to_date } = getDefaultDateRange();

	const [dateRange, setDateRange] = useState<{
		from: Date | undefined;
		to: Date | undefined;
	} | null>({
		from: from_date,
		to: to_date,
	});

	// If we're at /salary/<uuid>, treat it as a 'view' on the existing record
	// regardless of whether ?action=… was passed in the URL.
	const salaryAction = (
		recordId ? ((action as 'view' | 'edit') ?? 'view') : 'create'
	) as 'create' | 'view' | 'edit';
	const salaryCreateMutation = useSalaryControllerCreateStaffSalary();
	const summaryRef = useRef<HTMLDivElement>(null);

	// In CREATE mode, pre-fill the period picker so the next period starts the
	// day after the last APPROVED/PAID period and ends at that month's last
	// calendar day. Prevents accidental overlaps and saves the user a click.
	// DRAFT periods don't constrain the suggestion (they can be edited/deleted).
	const { data: latestPeriod } = useQuery<{
		to_date: string | null;
		payroll_status: 'APPROVED' | 'PAID' | null;
	}>({
		queryKey: ['salary-latest-period', { branch_id: userData?.active_branch_id }],
		queryFn: () =>
			customFetcherEsm({
				url: '/api/salary/latest-period',
				method: 'GET',
				params: { branch_id: userData?.active_branch_id },
			}),
		enabled: salaryAction === 'create' && !!userData?.active_branch_id,
	});

	const hasPrefilledFromLatestRef = useRef(false);

	// Payroll state machine
	const [payrollStatus, setPayrollStatus] = useState<PayrollStatus>('DRAFT');
	const [selectedStaffDetails, setSelectedStaffDetails] =
		useState<SalaryCalculationResult | null>(null);
	const [selectedStaffSalaryId, setSelectedStaffSalaryId] = useState<
		string | null
	>(null);

	// State transition mutations
	const approveMutation = useSalaryControllerApproveSalary({
		mutation: {
			onSuccess: () => setPayrollStatus('APPROVED'),
			onError: (error) => {
				handleApiError(error);
			},
		},
	});

	const [isPayModalOpen, setIsPayModalOpen] = useState(false);

	// PATCH /api/salary/:id — edit a DRAFT period's dates + staff list. The
	// backend rejects with STAFF_SALARY_NOT_EDITABLE for anything past DRAFT.
	const updateMutation = useMutation({
		mutationFn: (payload: {
			id: string;
			from_date: string;
			to_date: string;
			logs: ReturnType<typeof generateSalaryLogs>;
		}) =>
			customFetcherEsm({
				url: `/api/salary/${payload.id}`,
				method: 'PATCH',
				data: {
					from_date: payload.from_date,
					to_date: payload.to_date,
					logs: payload.logs,
				},
			}),
		onSuccess: () => {
			toast.success(t('Qoralama yangilandi'));
			queryClient.invalidateQueries({ queryKey: ['salary-record', recordId] });
			queryClient.invalidateQueries({ queryKey: ['salary'] });
			navigate('/salary');
		},
		onError: (err) => handleApiError(err as AxiosError),
	});

	// Pull payroll_status + id + period from the loaded record on first hit
	// (and on refetches). Keeps the page in sync with backend state so the
	// state-machine buttons reflect reality, not a hardcoded DRAFT default.
	useEffect(() => {
		if (!existingRecord) return;
		setPayrollStatus(existingRecord.payroll_status);
		setSelectedStaffSalaryId(existingRecord.id);
		const from = fromUtcCalendarDate(existingRecord.from_date);
		const to = fromUtcCalendarDate(existingRecord.to_date);
		setDateRange({ from, to });
		// Also seed the form so the editable picker shows the saved period.
		// Schema requires both sides — guard the setValue accordingly.
		if (from && to) {
			form.setValue('date', { from, to });
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [existingRecord]);

	// On CREATE mode, once the latest non-DRAFT period arrives, seed the
	// picker: from = (latest.to_date + 1 day), to = end-of-from's-month.
	// Runs once — a ref guards against clobbering subsequent user edits.
	useEffect(() => {
		if (salaryAction !== 'create') return;
		if (hasPrefilledFromLatestRef.current) return;
		if (!latestPeriod) return;
		// No prior period — fall back to whatever getDefaultDateRange seeded.
		if (!latestPeriod.to_date) {
			hasPrefilledFromLatestRef.current = true;
			return;
		}
		const last = fromUtcCalendarDate(latestPeriod.to_date);
		if (!last) {
			hasPrefilledFromLatestRef.current = true;
			return;
		}
		const nextFrom = new Date(
			last.getFullYear(),
			last.getMonth(),
			last.getDate() + 1,
		);
		const nextTo = new Date(nextFrom.getFullYear(), nextFrom.getMonth() + 1, 0);
		setDateRange({ from: nextFrom, to: nextTo });
		form.setValue('date', { from: nextFrom, to: nextTo });
		hasPrefilledFromLatestRef.current = true;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [latestPeriod, salaryAction]);

	const { actions: stateMachineActions, transitionTo } = useSalaryStateMachine({
		currentStatus: payrollStatus,
		onTransition: async (newStatus) => {
			if (!selectedStaffSalaryId) {
				toast.error(t('Maosh identifikatori topilmadi'));
				return;
			}

			switch (newStatus) {
				case 'APPROVED':
					// DRAFT → APPROVED: runs the engine inline and freezes line items
					// in one Prisma transaction. No separate calculate step.
					await approveMutation.mutateAsync({
						data: {
							staff_salary_id: selectedStaffSalaryId,
							approved_by: userData?.id!,
						},
					});
					break;
				case 'PAID':
					setIsPayModalOpen(true);
					// modal owns the mutation + its own success toast; signal
					// to the state machine to skip the auto "status changed" toast.
					return false;
			}
		},
	});

	const defaultPayAmount = Number((existingRecord as any)?.gross_amount ?? 0);
	const defaultPayDescription = existingRecord
		? t("Maosh to'lovi: {{from}} - {{to}}", {
				from: formatUtcCalendarDate(existingRecord.from_date),
				to: formatUtcCalendarDate(existingRecord.to_date),
			})
		: '';

	const form = useForm<SalarySampleTypeSchema>({
		resolver: zodResolver(salaryCreateSchema(t)),
		mode: 'onChange',
		defaultValues: {
			date: {
				from: dateRange?.from,
				to: dateRange?.to,
			},
		},
	});

	const {
		handleSubmit,
		control,
		formState: { isValid },
	} = form;

	const fields = useWatch({
		control,
	});

	const query = {
		branch_id: userData?.active_branch_id!,
		from_date:
			toUtcCalendarStart(fields?.date?.from) ||
			toUtcCalendarStart(dateRange?.from) ||
			toUtcCalendarStart(from_date) ||
			from_date_param ||
			undefined,
		to_date:
			toUtcCalendarEnd(fields?.date?.to) ||
			toUtcCalendarEnd(dateRange?.to) ||
			toUtcCalendarEnd(to_date) ||
			to_date_param ||
			undefined,
	};

	const {
		data: calculation,
		isLoading,
		error,
	} = useSalaryControllerCalculateStaffSalary<{
		data: SalaryCalculationResult[];
		aggregate_hash?: string;
	}>(query, {
		query: {
			enabled:
				!!userData?.active_branch_id && !!query.from_date && !!query.to_date,
			queryKey: ['salary-calculate', query],
		},
	});

	useEffect(() => {
		if (from_date_param && to_date_param) {
			setDateRange({
				from: new Date(from_date_param),
				to: new Date(to_date_param),
			});
			form.setValue('date', {
				from: new Date(from_date_param),
				to: new Date(to_date_param),
			});
		}
	}, [from_date_param, to_date_param]);

	useEffect(() => {
		if (selectedStaffDetails && summaryRef.current) {
			summaryRef.current.scrollIntoView({
				behavior: 'smooth',
				block: 'start',
			});
		}
	}, [selectedStaffDetails]);

	// ---- Tabel (manual hours) for BY_ATTENDANCE_HOURS staff -----------------
	const [tabelStaff, setTabelStaff] = useState<TabelStaffInfo | null>(null);

	const { data: orgPolicy } = useOrganizationPolicyControllerFindOneByOrgId<{
		work_start_time?: string | null;
		work_end_time?: string | null;
		working_days?: string[];
		daily_work_hours?: number | string | null;
	}>(userData?.active_org_id as string, {
		query: { enabled: !!userData?.active_org_id },
	});

	const tabelWorkWindow = useMemo<TabelWorkWindow | null>(() => {
		const start = orgPolicy?.work_start_time;
		const end = orgPolicy?.work_end_time;
		if (!start || !end) return null;
		const [startHour, startMinute] = start.split(':').map(Number);
		const [endHour, endMinute] = end.split(':').map(Number);
		const windowSpan =
			(endHour * 60 + endMinute - (startHour * 60 + startMinute)) / 60;
		if (!Number.isFinite(windowSpan) || windowSpan <= 0) return null;
		// Norms use daily_work_hours (lunch excluded, default 8) — the window
		// span only clips actual clock time.
		const normHours = Number(orgPolicy?.daily_work_hours);
		return {
			start,
			end,
			dailyHours: Number.isFinite(normHours) && normHours > 0 ? normHours : 8,
			workingDays:
				orgPolicy?.working_days && orgPolicy.working_days.length > 0
					? orgPolicy.working_days
					: [...WEEKDAY_TOKENS].filter((token) => token !== 'SUNDAY'),
		};
	}, [orgPolicy]);

	const staffListParams = {
		branch_id: userData?.active_branch_id as string,
		org_id: userData?.active_org_id as string,
		pageable: false,
	};
	const { data: orgStaffList } = useOrgStaffControllerGetOrgStaff<
		Array<StaffType>
	>(staffListParams, {
		query: {
			queryKey: ['org-staff', staffListParams],
			enabled: !!userData?.active_branch_id && !!userData?.active_org_id,
		},
	});

	const attendanceStaff = useMemo(() => {
		const map = new Map<string, AttendanceStaffMeta>();
		if (!tabelWorkWindow) return map;

		let workingDaysCount = 0;
		const from = fromUtcCalendarDate(query.from_date);
		const to = fromUtcCalendarDate(query.to_date);
		if (from && to) {
			for (
				const cursor = new Date(from);
				cursor.getTime() <= to.getTime();
				cursor.setDate(cursor.getDate() + 1)
			) {
				if (tabelWorkWindow.workingDays.includes(WEEKDAY_TOKENS[cursor.getDay()])) {
					workingDaysCount++;
				}
			}
		}

		for (const staff of orgStaffList ?? []) {
			// Salary config lives on the per-branch working-org row, not the
			// top-level staff record.
			const workingOrg =
				staff.user_working_organizations?.find(
					(org) => org.branch_id === userData?.active_branch_id,
				) ?? staff.user_working_organizations?.[0];
			if (
				workingOrg?.salary_calculation_type === 'HOURLY_RATE' &&
				workingOrg?.hourly_calculation_method === 'BY_ATTENDANCE_HOURS'
			) {
				const employmentRate = Number(workingOrg.employment_rate) || 1;
				map.set(staff.id, {
					staffId: staff.id,
					staffName: `${staff.first_name} ${staff.last_name}`,
					hourlyRate: Number(workingOrg.hourly_rate) || 0,
					employmentRate,
					periodNormHours:
						workingDaysCount * tabelWorkWindow.dailyHours * employmentRate,
				});
			}
		}
		return map;
	}, [
		orgStaffList,
		tabelWorkWindow,
		query.from_date,
		query.to_date,
		userData?.active_branch_id,
	]);

	const { cols } = useSalaryDetailsCols({
		attendanceStaff,
		onOpenTabel: setTabelStaff,
	});

	function handleRowClick(row: SalaryCalculationResult) {
		if (!row) return;
		setSelectedStaffDetails(row);
	}

	function generateSalaryLogs() {
		if (!calculation?.data) return [];

		return calculation.data.map((item) => ({
			branch_id: userData?.active_branch_id!,
			amount: Number(item.net_amount ?? item.gross_amount ?? 0),
			staff_id: item.staff?.id,
			salary_payment_type: SalaryPaymentTypeEnum.SALARY,
		}));
	}

	function onSubmit(data: SalarySampleTypeSchema) {
		const salaryLogs = generateSalaryLogs();

		if (!salaryLogs?.length) {
			toast.info(t('No salary logs generated'));
			return;
		}

		if (salaryAction === 'edit') {
			if (!recordId) {
				toast.error(t('Maosh identifikatori topilmadi'));
				return;
			}
			updateMutation.mutate({
				id: recordId,
				from_date: toUtcCalendarStart(data?.date?.from)!,
				to_date: toUtcCalendarEnd(data?.date?.to)!,
				logs: salaryLogs,
			});
			return;
		}

		salaryCreateMutation.mutate(
			{
				data: {
					branch_id: userData?.active_branch_id!,
					created_by: userData?.worker_id!,
					from_date: toUtcCalendarStart(data?.date?.from)!,
					to_date: toUtcCalendarEnd(data?.date?.to)!,
					logs: salaryLogs,
				},
			},
			{
				onSuccess: () => {
					navigate('/salary');
					toast.success(t('Successfully created'));
				},
				onError: (err) => handleApiError(err),
			},
		);
	}

	if (error instanceof AxiosError) {
		throw new Error(error.response?.data?.message);
	}

	return (
		<Form {...form}>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							link: '/salary',
							title: t('Ish haqi'),
						},
						{
							title:
								salaryAction === 'create'
									? t('Yangi hisob-kitob')
									: t('Ish haqi haqida batafsil'),
							link: window.location.pathname,
						},
					]}
				/>
			</div>
			<Wrapper>
				<form
					onSubmit={handleSubmit(onSubmit)}
					className="flex min-h-[calc(100vh-7rem)] flex-col"
				>
					<header
						className={
							salaryAction === 'create'
								? 'mb-5 flex flex-col gap-4 border-b border-dashed border-amber-900/15 pb-5 md:flex-row md:items-end md:justify-between dark:border-amber-200/10'
								: 'mb-4 flex flex-col items-start justify-between gap-3 lg:flex-row lg:items-center'
						}
					>
						<div className="w-full">
							<div className="flex flex-wrap items-center gap-x-3 gap-y-1">
								<span
									aria-hidden="true"
									className="hidden h-px w-8 bg-amber-700/40 md:inline-block dark:bg-amber-200/30"
								/>
								<span className="font-mono text-[10px] uppercase tracking-[0.28em] text-amber-900/80 dark:text-amber-200/80">
									{salaryAction === 'create' ? t('Yangi qoralama') : t('Hisob-kitob')}
								</span>
							</div>
							<h1 className="mt-2 font-medium tracking-tight text-foreground xl:text-3xl lg:text-2xl md:text-xl text-lg leading-tight">
								{salaryAction === 'create'
									? t('Ish haqi qoralamasi')
									: t('Ish haqi haqida batafsil')}
							</h1>
							<p className="mt-2 max-w-prose text-muted-foreground text-sm leading-relaxed">
								{salaryAction === 'create'
									? t(
											"Davrni belgilang — tizim har bir xodim uchun qat'iy maosh va guruhlar bo'yicha ulushni avtomatik hisoblaydi.",
										)
									: t("Bu yerda ishaqi haqida batafsil ma'lumotlari ko'rsatiladi.")}
							</p>
							{/* PayrollControls moved to the sticky footer so all action
							 * buttons (Hisoblash / Tasdiqlash / Qulflash / …) share the
							 * same affordance as Saqlash / Yangilash. */}
						</div>
						<div className="w-full md:w-max">
							{salaryAction === 'view' ? (
								<FlexibleDateRangePicker
									range={{
										from: dateRange?.from,
										to: dateRange?.to,
									}}
									onChange={({ from, to }) => {
										setDateRange({ from, to });
									}}
								/>
							) : (
								<FormField
									control={control}
									name="date"
									render={({ field }) => (
										<FormItem>
											<FormLabel
												isRequired
												className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground"
											>
												{t('Hisob-kitob davri')}
											</FormLabel>
											<FormControl>
												<FlexibleDateRangePicker
													range={{
														from: field?.value.from,
														to: field?.value.to,
													}}
													onChange={({ from, to }) => {
														field.onChange({
															from,
															to,
														});
													}}
												/>
											</FormControl>
										</FormItem>
									)}
								/>
							)}
						</div>
					</header>

					{salaryAction === 'create' && (
						<PayrollSummaryStrip
							results={calculation?.data || []}
							period={{ from: dateRange?.from, to: dateRange?.to }}
							aggregateHash={calculation?.aggregate_hash}
							isLoading={isLoading}
						/>
					)}

					<DataTable
						columns={cols}
						data={calculation?.data || []}
						isLoading={isLoading}
						onRowClick={handleRowClick}
						responsiveComponent={
							<SalaryCalculationMobile
								calculationResult={calculation?.data || []}
								onSelectStaff={handleRowClick}
							/>
						}
					/>

					{/* Per-staff breakdown (worker retainer + per-group earnings) */}
					{selectedStaffDetails && (
						<div ref={summaryRef} className="scroll-mt-4">
							<SalaryStaffSummaryCard result={selectedStaffDetails} />
							<SalaryLedgerJournal result={selectedStaffDetails} />
						</div>
					)}

					{/* Spacer so content isn't hidden under the sticky action bar */}
					<div className="h-24" aria-hidden="true" />

					<div className="sticky bottom-0 left-0 right-0 z-30 -mx-3 mt-auto border-t border-amber-900/15 bg-background/80 px-4 py-3 backdrop-blur-md supports-[backdrop-filter]:bg-background/65 dark:border-amber-200/10">
						<div className="mx-auto flex max-w-[calc(100%-0.5rem)] flex-wrap items-center justify-between gap-3">
							<div className="flex items-baseline gap-3">
								<span
									aria-hidden="true"
									className="inline-block h-1.5 w-1.5 rotate-45 bg-amber-700/60 dark:bg-amber-200/50"
								/>
								<span className="text-[13px] text-muted-foreground">
									{t('Tasdiqlashga tayyor jami')}
								</span>
								<span className="font-mono tabular-nums text-base font-medium text-amber-900 md:text-lg dark:text-amber-100">
									{formatCurrency(
										(calculation?.data || []).reduce(
											(acc, r) => acc + (r.net_amount ?? 0),
											0,
										),
										'uz-UZ',
										'UZS',
										0,
									)}
								</span>
								<span
									aria-hidden="true"
									className="hidden h-3 w-px bg-border md:inline-block"
								/>
								<span className="hidden font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground md:inline">
									{(calculation?.data || []).length} {t('xodim')}
								</span>
							</div>
							<div className="flex items-center gap-2">
								{salaryAction === 'view' ? (
									<PayrollControls
										currentStatus={payrollStatus}
										actions={stateMachineActions}
										onTransition={transitionTo}
										disabled={isLoading}
									/>
								) : (
									<>
										<Button variant="outline" type="button" onClick={() => navigate(-1)}>
											{t('Bekor qilish')}
										</Button>
										<Button
											type="submit"
											loading={
												salaryAction === 'edit'
													? updateMutation.isPending
													: salaryCreateMutation.isPending
											}
											disabled={!isValid}
										>
											{salaryAction === 'edit' ? t('Yangilash') : t('Saqlash')}
										</Button>
									</>
								)}
							</div>
						</div>
					</div>
				</form>
			</Wrapper>
			<PaySalaryModal
				open={isPayModalOpen}
				onOpenChange={setIsPayModalOpen}
				salaryId={selectedStaffSalaryId ?? ''}
				branchId={userData?.active_branch_id ?? ''}
				defaultAmount={defaultPayAmount}
				defaultDescription={defaultPayDescription}
			/>
			<StaffTabelDrawer
				staff={tabelStaff}
				onClose={() => setTabelStaff(null)}
				branchId={userData?.active_branch_id ?? ''}
				fromDate={query.from_date}
				toDate={query.to_date}
				isEditable={salaryAction === 'create' || payrollStatus === 'DRAFT'}
				workWindow={tabelWorkWindow}
			/>
		</Form>
	);
}
