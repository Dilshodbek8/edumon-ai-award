import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '@esm-front/shared-ui';
import { AttendanceStatusEnum } from '@esm-front/shared/enum';
import type { StudentAttendance } from '@esm-front/shared/types';
import { CheckCircle2, Clock, Users, XCircle } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import useAttendanceDaysStore from '../../../_shared/store/useAttendanceDaysStore';

export function AttendanceHeader() {
	const { t } = useTranslation();
	const { days } = useAttendanceDaysStore();

	const studentCount = days?.studentsAttendances?.length ?? 0;

	const stats = useMemo(() => {
		if (!days?.studentsAttendances) return { present: 0, absent: 0, late: 0 };
		const allAttendances = days.studentsAttendances.flatMap((s) =>
			Object.values(s).filter(
				(v): v is StudentAttendance =>
					typeof v === 'object' && v !== null && 'attendance_type' in v,
			),
		);
		return {
			present: allAttendances.filter(
				(a) => a.attendance_type === AttendanceStatusEnum.PRESENT,
			).length,
			absent: allAttendances.filter(
				(a) => a.attendance_type === AttendanceStatusEnum.ABSENT,
			).length,
			late: allAttendances.filter(
				(a) => a.attendance_type === AttendanceStatusEnum.LATE,
			).length,
		};
	}, [days?.studentsAttendances]);

	return (
		<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
			<div className="flex items-center gap-3">
				<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-md shadow-primary/30">
					<Users className="h-5 w-5 text-primary-foreground" />
				</div>
				<div>
					<h1 className="text-lg font-semibold tracking-tight md:text-xl">
						{t('Davomat')}
					</h1>
					<p className="text-xs text-muted-foreground" aria-live="polite">
						{studentCount} {t('talabalar')}
					</p>
				</div>
			</div>

			<TooltipProvider delayDuration={200}>
				<div className="flex items-center gap-2">
					<Tooltip>
						<TooltipTrigger asChild>
							<div className="flex cursor-default items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 dark:bg-emerald-950/40">
								<CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
								<span className="text-xs font-medium tabular-nums text-emerald-700 dark:text-emerald-300">
									{stats.present}
								</span>
							</div>
						</TooltipTrigger>
						<TooltipContent>
							<p>{t('Keldi')}</p>
						</TooltipContent>
					</Tooltip>

					<Tooltip>
						<TooltipTrigger asChild>
							<div className="flex cursor-default items-center gap-1.5 rounded-lg bg-rose-50 px-2.5 py-1.5 dark:bg-rose-950/40">
								<XCircle className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
								<span className="text-xs font-medium tabular-nums text-rose-700 dark:text-rose-300">
									{stats.absent}
								</span>
							</div>
						</TooltipTrigger>
						<TooltipContent>
							<p>{t('Kelmadi')}</p>
						</TooltipContent>
					</Tooltip>

					<Tooltip>
						<TooltipTrigger asChild>
							<div className="flex cursor-default items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 dark:bg-amber-950/40">
								<Clock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
								<span className="text-xs font-medium tabular-nums text-amber-700 dark:text-amber-300">
									{stats.late}
								</span>
							</div>
						</TooltipTrigger>
						<TooltipContent>
							<p>{t('Kechikdi')}</p>
						</TooltipContent>
					</Tooltip>
				</div>
			</TooltipProvider>
		</div>
	);
}
