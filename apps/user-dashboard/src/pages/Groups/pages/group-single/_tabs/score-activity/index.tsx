import {
	handleApiError,
	useStudentAndGroupControllerCreateStudentAttendanceInfo,
} from '@esm-front/shared';
import {
	cn,
	DataTable,
	type ExtendedColumnDef,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormMessage,
	Input,
} from '@esm-front/shared-ui';
import type {
	FormattedAttendanceDate,
	StudentAttendance,
} from '@esm-front/shared/types';
import { handleValidInput } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Row } from '@tanstack/react-table';
import { queryClient } from '@user-dashboard/main';
import useAutoCoinStore from '@user-dashboard/store/useAutoCoinStore';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import type { ExtendedColumnType } from '../..';
import CancelLectureNotify, {
	getCanceledLectureNotifyFeedback,
} from '../../_shared/components/cancel-lecture-notify';
import { TimelineNavigator } from '../../_shared/components/timelineNavigator';
import { getStatusColor } from '../../_shared/constants/lesson-date-colors';
import useAttendanceDaysStore from '../../_shared/store/useAttendanceDaysStore';
import { formatDateAttendanceLecture } from '../../_shared/utils/format-date-smart';
import { ActivityHeader } from './_components/activity-header';
import ScoreActivityMobile from './_components/data-table/score-activity-mobile';
import {
	type GroupSingleActivityFormSchema,
	groupSingleActivityFormSchema,
} from './_schema';

export default function StudentScoreActivity() {
	const { t } = useTranslation();
	const { autoCoinData } = useAutoCoinStore();
	const limitActiveness = autoCoinData?.find(
		(item: any) => item.auto_coin_type.type === 'STUDENT_ACTIVENESS',
	);

	const tableScrollRef = useRef<HTMLButtonElement | null>(null);

	const [attendancesId, setAttendancesId] = useState('');
	const { days } = useAttendanceDaysStore();

	const createStudentAttendanceDayMutation =
		useStudentAndGroupControllerCreateStudentAttendanceInfo({
			mutation: {
				onSuccess: () => {
					toast.success(t('Muvaffaqiyatli yagilandi'));
					queryClient.invalidateQueries({ queryKey: ['attendance-info'] });
				},
				onError: (err) => handleApiError(err),
			},
		});

	const form = useForm<GroupSingleActivityFormSchema>({
		resolver: zodResolver(groupSingleActivityFormSchema),
		defaultValues: {
			students_active: [],
		},
		mode: 'onChange',
	});

	const [attendancesDay, setAttendancesDay] = useState<string>('');

	const { control, handleSubmit } = form;
	const { remove, append } = useFieldArray({
		control,
		name: 'students_active',
	});

	const onSubmitScoreForActiveness = (values: GroupSingleActivityFormSchema) => {
		if (!attendancesId) {
			toast.error(t('Tanlangan kun uchun yoqlama mavjud emas'));
			return;
		}

		if (limitActiveness) {
			const max = limitActiveness?.max;
			const min = limitActiveness?.min;
			const valid = values.students_active.every(
				(student_active) =>
					student_active?.score_for_activeness >= min! &&
					student_active?.score_for_activeness <= max!,
			);
			if (!valid) {
				toast.error(
					t(
						`Limitdan ko'proq yoki kamroq coin berish mumkinemas ${min || 0} - ${max || 0}`,
					),
				);
				return;
			}
		}
		createStudentAttendanceDayMutation.mutate({
			data: {
				operation_type: 'ACTIVENESS',
				students_attendance_date_id: attendancesId,
				attendance_list: values.students_active,
			},
		});
	};

	const handleSelectDate = (key: string) => {
		remove();
		setAttendancesDay(key);

		const attendanceDate = days?.formattedAttendanceDates?.[key];
		if (attendanceDate) {
			setAttendancesId(attendanceDate.id);
		}
	};

	const getScoreActiveness = (row: Row<ExtendedColumnType>, key: string) => {
		return (row.original[key] as StudentAttendance)?.score_for_activeness;
	};

	useEffect(() => {
		if (!attendancesId && attendancesDay) {
			const attendanceDate = days?.formattedAttendanceDates?.[attendancesDay];
			if (attendanceDate) {
				setAttendancesId(attendanceDate.id);
			}
		}
	}, [attendancesId, attendancesDay, days]);

	useEffect(() => {
		tableScrollRef.current?.scrollIntoView({
			behavior: 'smooth',
			block: 'nearest',
			inline: 'center',
		});
	}, [attendancesDay]);

	const dynamicDates = useMemo(
		() => Object.keys(days?.formattedAttendanceDates || {}),
		[days],
	);

	function handleDateSelection(
		formattedAttendanceDay: FormattedAttendanceDate,
		attendanceKey: string,
	) {
		switch (formattedAttendanceDay?.status) {
			case 'CANCELLED':
				toast(t('Bu kun uchun yoqlama bekor qilingan'));
				break;
			case 'MOVED':
				toast(t("Bu kun uchun yoqlama boshqa kunga ko'chirilgan"));
				break;
			default:
				handleSelectDate(attendanceKey);
				break;
		}
	}

	const renderDateCell = (
		key: string,
		isActiveDate: boolean,
		row: Row<ExtendedColumnType>,
	) => {
		const date = row.original?.[key] as StudentAttendance | null;
		const student = row.original?.student;

		const score = getScoreActiveness(row, key);

		if (!isActiveDate) {
			return (
				<span
					className={cn(
						'flex h-7 items-center justify-center rounded-full border text-xs font-medium',
						score
							? 'w-auto bg-muted/60 px-2.5 py-0.5'
							: 'w-7 border-dashed border-muted-foreground/25',
					)}
				>
					{getScoreActiveness(row, key)}
				</span>
			);
		}

		if (!date) {
			return (
				<span className="flex h-7 w-7 rounded-full border-2 border-dashed border-muted-foreground/25" />
			);
		}

		return (
			<FormField
				control={control}
				name="students_active"
				render={({ field }) => {
					const studentActive = field.value?.find(
						(student_active) => student_active?.student_id === student?.student_id,
					);

					if (!studentActive && date) {
						append(date);
					}

					return (
						<FormItem>
							<FormControl>
								<Input
									defaultValue={
										studentActive?.score_for_activeness ??
										(row.original[key] as StudentAttendance)?.score_for_activeness
									}
									onChange={(e) => {
										const value = e.target.value;
										field.onChange(
											field.value.map((student_active) => {
												if (student_active.student_id === student?.student_id) {
													return {
														...student_active,
														score_for_activeness: Number(value),
													};
												}
												return student_active;
											}),
										);
									}}
									autoFocus
									maxLength={10}
									max={10}
									onInput={handleValidInput}
									type="text"
									className="flex h-7 w-16 items-center justify-center rounded-lg border-primary/30 bg-primary/5 px-2 py-0.5 text-center text-sm font-medium shadow-sm transition-colors focus:border-primary focus:ring-1 focus:ring-primary/20"
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					);
				}}
			/>
		);
	};

	const columns: ExtendedColumnDef<ExtendedColumnType, string>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 30,
			fixed: 'left',
			cell: ({ row }) => row.index + 1,
		},
		{
			cellId: '1',
			accessorKey: 'student',
			header: t('Talabalar'),
			width: 200,
			fixed: 'left',
			cell: ({ row }) => {
				const student = row.original?.student?.student;
				if (!student) return '—';
				const initials = `${student.first_name?.charAt(0) ?? ''}${student.last_name?.charAt(0) ?? ''}`;
				return (
					<div className="flex items-center gap-2.5">
						<div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 text-[10px] font-bold uppercase text-slate-600 dark:from-slate-800 dark:to-slate-700 dark:text-slate-300">
							{initials}
						</div>
						<span className="truncate text-sm font-medium">
							{student.first_name} {student.last_name}
						</span>
					</div>
				);
			},
		},
		...dynamicDates.map((key, i) => {
			const cellId = i + 2;
			const formattedAttendanceDates = days?.formattedAttendanceDates[key];
			const isActiveDate = key === attendancesDay;
			const color = getStatusColor(formattedAttendanceDates, key);

			if (!formattedAttendanceDates) {
				return {
					accessorKey: key,
					header: () => (
						<span
							style={{ color }}
							className="flex w-full cursor-pointer items-center justify-center text-center text-xs"
							onClick={() => toast.error(t('Bu kun uchun yoqlama yaratilmagan'))}
						>
							{formatDateAttendanceLecture(key)}
						</span>
					),
					cellId: `${cellId}`,
					width: 100,
					cell: () => (
						<div className="flex w-full items-center justify-center">
							<span className="flex h-7 w-7 rounded-full border-2 border-dashed border-muted-foreground/25" />
						</div>
					),
				};
			}

			return {
				accessorKey: key,
				header: () => (
					<div className="flex w-full flex-col items-center justify-center gap-0.5 text-center">
						<button
							type="button"
							onClick={() => handleDateSelection(formattedAttendanceDates, key)}
							disabled={
								formattedAttendanceDates?.status === 'CANCELLED' ||
								formattedAttendanceDates?.status === 'MOVED'
							}
							className={cn(
								'w-full rounded-lg px-2 py-1 text-xs transition-all duration-200',
								isActiveDate
									? 'bg-primary/10 font-bold text-primary shadow-sm'
									: 'hover:bg-muted/80',
							)}
							style={{ color: isActiveDate ? undefined : color }}
							ref={isActiveDate ? tableScrollRef : null}
						>
							{formatDateAttendanceLecture(key)}
						</button>

						{formattedAttendanceDates?.description && (
							<CancelLectureNotify
								fallback={getCanceledLectureNotifyFeedback(
									formattedAttendanceDates.status!,
								)}
								description={formattedAttendanceDates.description}
							/>
						)}
					</div>
				),
				cellId: `${cellId}`,
				width: isActiveDate ? 160 : 100,
				cell: ({ row }: { row: Row<ExtendedColumnType> }) => (
					<div className="flex w-full items-center justify-center">
						{renderDateCell(key, isActiveDate, row)}
					</div>
				),
			};
		}),
	];

	return (
		<Form {...form}>
			<form
				onSubmit={handleSubmit(onSubmitScoreForActiveness)}
				className="flex flex-col gap-4"
			>
				<TimelineNavigator />
				<ActivityHeader isPending={createStudentAttendanceDayMutation.isPending} />
				<div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm">
					<DataTable
						responsiveComponent={
							<ScoreActivityMobile
								attendancesDay={attendancesDay}
								handleSelectDate={handleSelectDate}
							/>
						}
						columns={columns}
						data={days?.studentsAttendances || []}
					/>
				</div>
			</form>
		</Form>
	);
}
