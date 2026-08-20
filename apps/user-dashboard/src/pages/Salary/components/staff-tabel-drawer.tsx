import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaFooter,
	CredenzaHeader,
	CredenzaTitle,
	NumberInput,
} from '@esm-front/shared-ui';
import {
	type DayOffsEntity,
	useDayOffsControllerFindAll,
} from '@esm-front/shared';
import { customFetcherEsm, fromUtcCalendarDate } from '@esm-front/shared/utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { CalendarClock, SaveIcon, Wand2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import useUserStore from '../../../store/useUserDataStore';

export interface TabelStaffInfo {
	staffId: string;
	staffName: string;
	hourlyRate: number;
	employmentRate: number;
}

export interface TabelWorkWindow {
	start: string;
	end: string;
	dailyHours: number;
	workingDays: string[];
}

interface AttendanceRangeRow {
	id: string;
	date: string;
	net_hours: number | string | null;
	paid_hours: number | string | null;
	status: string | null;
}

interface Props {
	readonly staff: TabelStaffInfo | null;
	readonly onClose: () => void;
	readonly branchId: string;
	readonly fromDate?: string;
	readonly toDate?: string;
	readonly isEditable: boolean;
	readonly workWindow: TabelWorkWindow | null;
}

export const WEEKDAY_TOKENS = [
	'SUNDAY',
	'MONDAY',
	'TUESDAY',
	'WEDNESDAY',
	'THURSDAY',
	'FRIDAY',
	'SATURDAY',
] as const;

const dayKey = (date: Date) => format(date, 'yyyy-MM-dd');

/**
 * Manual "tabel" — per-day payable hours of one hourly-attendance worker for
 * the payroll period. Writes back to real Attendance rows (single source of
 * truth); the salary preview recalculates from them on save.
 */
export function StaffTabelDrawer({
	staff,
	onClose,
	branchId,
	fromDate,
	toDate,
	isEditable,
	workWindow,
}: Props) {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const queryClient = useQueryClient();
	const [hoursByDay, setHoursByDay] = useState<Record<string, string>>({});

	const { data: attendanceRows, isLoading } = useQuery({
		queryKey: ['staff-tabel', staff?.staffId, branchId, fromDate, toDate],
		enabled: !!staff && !!fromDate && !!toDate,
		queryFn: () =>
			customFetcherEsm<AttendanceRangeRow[]>({
				url: '/api/staff-attendance/range',
				method: 'GET',
				params: {
					staff_id: staff?.staffId,
					branch_id: branchId,
					from_date: fromDate,
					to_date: toDate,
				},
			}),
	});

	const rowByDay = useMemo(() => {
		const map = new Map<string, AttendanceRangeRow>();
		for (const row of attendanceRows ?? []) {
			map.set(dayKey(new Date(row.date)), row);
		}
		return map;
	}, [attendanceRows]);

	const { data: dayOffs } = useDayOffsControllerFindAll<DayOffsEntity[]>(
		{ branch_id: branchId },
		{ query: { enabled: !!staff && !!branchId } },
	);

	// day key → paid? for every day inside a DayOffs (holiday) range.
	const holidayByDay = useMemo(() => {
		const map = new Map<string, { paid: boolean }>();
		for (const dayOff of dayOffs ?? []) {
			const from = fromUtcCalendarDate(dayOff.from_date);
			const to = fromUtcCalendarDate(dayOff.to_date);
			if (!from || !to) continue;
			for (
				const cursor = new Date(from);
				cursor.getTime() <= to.getTime();
				cursor.setDate(cursor.getDate() + 1)
			) {
				map.set(dayKey(cursor), {
					// Optional in the generated type; the DB default is true (paid).
					paid: dayOff.is_salary_calculated_on_holidays ?? true,
				});
			}
		}
		return map;
	}, [dayOffs]);

	// One row per working day of the period (org working days only).
	const days = useMemo(() => {
		if (!workWindow) return [];
		const start = fromUtcCalendarDate(fromDate);
		const end = fromUtcCalendarDate(toDate);
		if (!start || !end) return [];
		const result: Array<{ key: string; date: Date }> = [];
		for (
			const cursor = new Date(start);
			cursor.getTime() <= end.getTime();
			cursor.setDate(cursor.getDate() + 1)
		) {
			if (workWindow.workingDays.includes(WEEKDAY_TOKENS[cursor.getDay()])) {
				result.push({ key: dayKey(cursor), date: new Date(cursor) });
			}
		}
		return result;
	}, [fromDate, toDate, workWindow]);

	const dailyNorm = workWindow
		? Math.round(workWindow.dailyHours * (staff?.employmentRate ?? 1) * 100) / 100
		: 0;

	// Seed inputs from stored paid_hours whenever the target staff/data changes.
	useEffect(() => {
		if (!staff) return;
		const seeded: Record<string, string> = {};
		for (const day of days) {
			const stored = rowByDay.get(day.key)?.paid_hours;
			seeded[day.key] =
				stored == null || Number(stored) === 0 ? '' : String(Number(stored));
		}
		setHoursByDay(seeded);
	}, [staff, days, rowByDay]);

	const fillBySchedule = () => {
		setHoursByDay((current) => {
			const next = { ...current };
			for (const day of days) {
				// Holidays are skipped: paid ones are credited by the salary
				// engine automatically, unpaid ones must stay empty.
				if (holidayByDay.has(day.key)) continue;
				if (!next[day.key]) next[day.key] = String(dailyNorm);
			}
			return next;
		});
	};

	const changedItems = useMemo(() => {
		if (!staff) return [];
		return days.flatMap((day) => {
			const entered = hoursByDay[day.key];
			const stored = rowByDay.get(day.key)?.paid_hours;
			const enteredValue = entered === '' || entered == null ? 0 : Number(entered);
			const storedValue = stored == null ? null : Number(stored);
			// Untouched empty day with no row — nothing to write.
			if (storedValue == null && enteredValue === 0) return [];
			if (storedValue != null && Math.abs(storedValue - enteredValue) < 0.005)
				return [];
			return [
				{ worker_id: staff.staffId, date: day.key, paid_hours: enteredValue },
			];
		});
	}, [days, hoursByDay, rowByDay, staff]);

	const totalHours = days.reduce(
		(sum, day) => sum + (Number(hoursByDay[day.key]) || 0),
		0,
	);

	const saveMutation = useMutation({
		mutationFn: () =>
			customFetcherEsm({
				url: '/api/staff-attendance/bulk-upsert',
				method: 'POST',
				data: {
					branch_id: branchId,
					created_by: userData?.id,
					items: changedItems,
				},
			}),
		onSuccess: () => {
			toast.success(t('Davomat soatlari saqlandi'));
			queryClient.invalidateQueries({ queryKey: ['staff-tabel'] });
			queryClient.invalidateQueries({ queryKey: ['salary-calculate'] });
		},
	});

	return (
		<Credenza open={!!staff} onOpenChange={(open) => !open && onClose()}>
			<CredenzaContent className="px-0 pb-0 md:w-[520px] md:max-w-[95vw]">
				<CredenzaHeader className="px-4">
					<Button
						variant="outline"
						size="icon"
						className="my-2 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background [&_svg:not([class*='size-'])]:size-5"
					>
						<CalendarClock className="h-5 w-5" />
					</Button>
					<CredenzaTitle className="my-2 font-medium">
						{t('Davomat soatlari')} — {staff?.staffName}
					</CredenzaTitle>
				</CredenzaHeader>

				<div className="flex h-full flex-col overflow-y-auto px-4 pb-2">
					{workWindow && (
						<p className="mb-2 text-muted-foreground text-sm">
							{t('Tashkilot ish vaqti')}: {workWindow.start}–{workWindow.end} ·{' '}
							{t('Kunlik norma')}: {dailyNorm} {t('soat')}
							{(staff?.employmentRate ?? 1) !== 1 &&
								` (${t('Stavka')} ${staff?.employmentRate})`}
						</p>
					)}
					{!isEditable && (
						<p className="mb-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-amber-800 text-sm dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
							{t('Soatlar faqat QORALAMA holatidagi davrda tahrirlanadi.')}
						</p>
					)}

					<table className="w-full border-collapse text-sm">
						<thead className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm">
							<tr className="border-b text-left text-muted-foreground uppercase">
								<th className="py-2 pr-2 font-medium">{t('Sana')}</th>
								<th className="py-2 pr-2 font-medium">{t('Kelgan')}</th>
								<th className="py-2 font-medium">{t("To'lanadigan soat")}</th>
							</tr>
						</thead>
						<tbody>
							{isLoading ? (
								<tr>
									<td colSpan={3} className="py-6 text-center text-muted-foreground">
										{t('Yuklanmoqda')}...
									</td>
								</tr>
							) : (
								days.map((day) => {
									const row = rowByDay.get(day.key);
									const clocked = Number(row?.net_hours) || 0;
									const holiday = holidayByDay.get(day.key);
									return (
										<tr
											key={day.key}
											className={`border-b last:border-b-0 ${
												holiday && !holiday.paid ? 'opacity-50' : ''
											}`}
										>
											<td className="py-1.5 pr-2 tabular-nums">
												{format(day.date, 'dd.MM.yyyy')}
												{holiday && (
													<span
														className={`ml-1.5 rounded px-1.5 py-0.5 text-xs ${
															holiday.paid
																? 'bg-green-500/10 text-green-700 dark:text-green-400'
																: 'bg-muted text-muted-foreground'
														}`}
													>
														{holiday.paid
															? t("bayram (to'lanadi)")
															: t("bayram (to'lanmaydi)")}
													</span>
												)}
											</td>
											<td className="py-1.5 pr-2 text-muted-foreground tabular-nums">
												{clocked > 0 ? `${clocked} ${t('soat')}` : '—'}
											</td>
											<td className="py-1.5">
												<NumberInput
													value={
														hoursByDay[day.key] === '' || hoursByDay[day.key] == null
															? undefined
															: Number(hoursByDay[day.key])
													}
													min={0}
													max={24}
													disabled={!isEditable || (holiday && !holiday.paid)}
													decimalScale={2}
													placeholder={holiday?.paid ? t('avto') : String(dailyNorm)}
													className="h-8 w-24"
													onValueChange={(value) =>
														setHoursByDay((current) => ({
															...current,
															[day.key]: value == null ? '' : String(value),
														}))
													}
												/>
											</td>
										</tr>
									);
								})
							)}
						</tbody>
						<tfoot className="sticky bottom-0 bg-muted/60 backdrop-blur-sm">
							<tr>
								<td className="py-2 pr-2 font-medium">{t('Jami')}</td>
								<td />
								<td className="py-2 font-medium tabular-nums">
									{Math.round(totalHours * 100) / 100} {t('soat')}
									{staff && staff.hourlyRate > 0 && (
										<span className="ml-1 text-muted-foreground">
											≈{' '}
											{new Intl.NumberFormat('ru-RU').format(
												Math.round(totalHours * staff.hourlyRate),
											)}{' '}
											{t("so'm")}
										</span>
									)}
								</td>
							</tr>
						</tfoot>
					</table>
				</div>

				<CredenzaFooter className="sticky bottom-0 left-0 w-full border-t bg-background">
					<div className="flex w-full justify-center gap-4 p-4 align-middle">
						<Button
							variant="outline"
							type="button"
							className="w-full shadow-none"
							disabled={!isEditable}
							onClick={fillBySchedule}
						>
							<Wand2 className="mr-1 h-4 w-4" />
							{t("Jadval bo'yicha to'ldirish")}
						</Button>
						<Button
							type="button"
							className="w-full"
							loading={saveMutation.isPending}
							disabled={!isEditable || changedItems.length === 0}
							onClick={() => saveMutation.mutate()}
						>
							<SaveIcon className="mr-1 h-4 w-4" />
							{t('Saqlash')}
						</Button>
					</div>
				</CredenzaFooter>
			</CredenzaContent>
		</Credenza>
	);
}
