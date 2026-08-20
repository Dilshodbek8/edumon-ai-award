import {
	handleApiError,
	StudentAttendanceOperationType,
	useStudentAndGroupControllerCreateStudentAttendanceInfo,
} from '@esm-front/shared';
import { Button, Form } from '@esm-front/shared-ui';
import type {
	FormattedAttendanceDate,
	StudentAttendance,
} from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { format as dfFormat, parse as dfParse } from 'date-fns';
import { SaveIcon, Sparkles, Users } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { TimelineNavigator } from '../../_shared/components/timelineNavigator';
import useAttendanceDaysStore from '../../_shared/store/useAttendanceDaysStore';
import { AttendanceActionsModal } from './_components/attendance-actions-modal';
import AttendanceDataTable from './_components/attendance-data-table';
import { AttendanceForm } from './_components/attendance-form';
import { AttendanceHeader } from './_components/attendance-header';
import { type AttendanceFormSchema, attendanceFormSchema } from './_schema';
import useAttendanceActionsStore from './store/useAttendanceDateActions';

export const ATTENDANCE_DATE_FORMAT = 'dd.MM.yyyy HH:mm';

type PreFillEntry = {
	student_id: string;
	attendance_type: 'PRESENT' | 'LATE' | 'ABSENT';
};

export default function AttendanceInstance() {
	const { t } = useTranslation();
	const queryClient = useQueryClient();

	const form = useForm<AttendanceFormSchema>({
		resolver: zodResolver(attendanceFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			formatted_date: '',
			theme_id: '',
		},
	});

	const { attendanceStudents, prepareAttendanceStudents } =
		useAttendanceActionsStore();
	const { days } = useAttendanceDaysStore();

	const [lastSubmittedDate, setLastSubmittedDate] = useState<string | null>(
		null,
	);
	const [selectedAttendance, setSelectedAttendance] =
		useState<FormattedAttendanceDate | null>(null);

	// Pre-fill from building check-in logs — comes directly from the
	// attendance-days API response (computed on the backend for today's lesson)
	const preFill = (days as { students_pre_fill?: PreFillEntry[] } | undefined)
		?.students_pre_fill;

	const formattedAttendanceDates = useMemo(
		() => days?.formattedAttendanceDates || {},
		[days?.formattedAttendanceDates],
	);

	const todayDateOnly = dfFormat(new Date(), 'dd.MM.yyyy');

	const mutation = useStudentAndGroupControllerCreateStudentAttendanceInfo({
		mutation: {
			onSuccess: () => {
				toast.success(
					selectedAttendance?.id
						? t('Muvaffaqiyatli yangilandi')
						: t('Muvaffaqiyatli saqlandi'),
				);
				queryClient.invalidateQueries({ queryKey: ['attendance-info'] });
				setLastSubmittedDate(selectedAttendance?.formatted_date as string);
			},
			onError: (error) => handleApiError(error),
		},
	});

	const handleSelectAttendanceDay = useCallback(
		(day: FormattedAttendanceDate) => {
			setSelectedAttendance(day);
			if (!day?.theme_id || !day?.formatted_date) {
				toast.error(t('Bu sanaga biriktirilmagan mavzu topilmadi'));
				return;
			}
			form.setValue('formatted_date', day?.formatted_date);
			form.setValue('theme_id', day?.theme_id);

			const byId = new Map(
				preFill?.map((p) => [p.student_id, p.attendance_type]) ?? [],
			);

			const initialStudents = (days?.studentsAttendances ?? []).map((s: any) => {
				const sid =
					s.student?.student_id ?? s.student?.student?.id ?? s.student_id ?? s.id;
				const existing = s[day.formatted_date] as StudentAttendance | undefined;
				return {
					student_id: sid,
					attendance_type:
						existing?.attendance_type ?? byId.get(sid) ?? 'NOT_ASSIGNED',
					score_for_activeness: existing?.score_for_activeness ?? 0,
					score_for_homework: existing?.score_for_homework ?? 0,
					score_for_practice: existing?.score_for_practice ?? 0,
					id: existing?.id ?? '',
				};
			});

			prepareAttendanceStudents(initialStudents as any);
		},
		[form, prepareAttendanceStudents, days?.studentsAttendances, preFill],
	);

	useEffect(() => {
		if (lastSubmittedDate && formattedAttendanceDates[lastSubmittedDate]) {
			handleSelectAttendanceDay(formattedAttendanceDates[lastSubmittedDate]);
			setLastSubmittedDate(null);
		}
	}, [formattedAttendanceDates, lastSubmittedDate, handleSelectAttendanceDay]);

	useEffect(() => {
		if (!formattedAttendanceDates || selectedAttendance) return;

		const todayAttendance = Object.values(formattedAttendanceDates).find(
			(day) =>
				day?.formatted_date &&
				dfFormat(
					dfParse(day.formatted_date, ATTENDANCE_DATE_FORMAT, new Date()),
					'dd.MM.yyyy',
				) === todayDateOnly,
		);

		const firstAvailableDate = Object.values(formattedAttendanceDates).find(
			(day) => day?.formatted_date,
		);

		if (todayAttendance) {
			handleSelectAttendanceDay(todayAttendance);
		} else if (firstAvailableDate) {
			handleSelectAttendanceDay(firstAvailableDate);
		}
	}, [
		formattedAttendanceDates,
		selectedAttendance,
		todayDateOnly,
		handleSelectAttendanceDay,
	]);

	const handleSave = useCallback(() => {
		if (!selectedAttendance?.id) {
			toast.error(t('Iltimos, dars kunini tanlang'));
			return;
		}

		const payload = {
			students_attendance_date_id: selectedAttendance.id,
			attendance_list: attendanceStudents.map((item) => ({
				...item,
				id: item.id || undefined,
			})),
			operation_type: StudentAttendanceOperationType.ATTENDANCE,
		};

		mutation.mutateAsync({ data: payload } as any);
	}, [selectedAttendance, attendanceStudents, mutation, t]);

	return (
		<div className="flex flex-col gap-4">
			<TimelineNavigator />

			{/* Header + Form Card */}
			<div className="rounded-2xl border border-border/60 bg-gradient-to-b from-card to-card/80 shadow-sm">
				<div className="border-b border-border/40 bg-muted/20 px-5 py-4">
					<AttendanceHeader />
				</div>
				<div className="px-5 py-4">
					<Form {...form}>
						<AttendanceForm setLastSubmittedDate={setLastSubmittedDate} />
					</Form>
				</div>
			</div>

			{/* Table Section */}
			<div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm">
				<div className="flex items-center justify-between border-b border-border/40 bg-muted/20 px-5 py-3">
					<p className="text-sm font-medium text-muted-foreground">
						{t('Davomatni shakllantirish uchun sanani tanlang')}
					</p>
					<Button
						onClick={handleSave}
						disabled={!attendanceStudents.length || mutation.isPending}
						loading={mutation.isPending}
						className="gap-2 rounded-xl px-5"
					>
						<SaveIcon className="h-4 w-4" />
						{t('Davomatni saqlash')}
					</Button>
				</div>
				{preFill && preFill.length > 0 && (
					<div className="flex items-center gap-3 border-b border-border/40 bg-primary/[0.04] px-5 py-3 dark:bg-primary/[0.07]">
						<div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-inset ring-primary/15">
							<Sparkles className="h-4 w-4" />
						</div>
						<p className="text-sm leading-snug text-muted-foreground">
							{t(
								"Binoga kirish ma'lumotlari asosida avtomatik to'ldirildi — saqlashdan oldin tekshiring",
							)}
						</p>
						<span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs font-medium tabular-nums text-primary ring-1 ring-inset ring-primary/15">
							<Users className="h-3.5 w-3.5" />
							{preFill.length}
						</span>
					</div>
				)}
				<div className="p-1">
					<AttendanceDataTable
						handleSelectAttendanceDay={handleSelectAttendanceDay}
						selectedAttendance={selectedAttendance}
					/>
				</div>
			</div>

			<AttendanceActionsModal />
		</div>
	);
}
