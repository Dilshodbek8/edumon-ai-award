import {
	StudentNameCell,
	cn,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import { AttendanceStatusEnum } from '@esm-front/shared/enum';
import type {
	AttendanceStudentType,
	FormattedAttendanceDate,
	StudentAttendance,
} from '@esm-front/shared/types';
import { formatCreatedAtWithTimeMinutes } from '@esm-front/shared/utils';
import type { CellContext } from '@tanstack/react-table';
import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import type { ExtendedColumnType } from '../../..';
import CancelLectureNotify, {
	getCanceledLectureNotifyFeedback,
} from '../../../_shared/components/cancel-lecture-notify';
import {
	getStatusColor,
	LESSON_COLORS,
} from '../../../_shared/constants/lesson-date-colors';
import useAttendanceDaysStore from '../../../_shared/store/useAttendanceDaysStore';
import { formatDateAttendanceLecture } from '../../../_shared/utils/format-date-smart';
import { isCancelledOrMoved } from '../../../_shared/utils/is-lecture-canceled';
import buttonStyles from '../helpers/attendance-button-styles';
import useAttendanceActionsStore from '../store/useAttendanceDateActions';
import { AttendanceIcon, Circle } from './attendance-icon';
import { MoreActionsDropdownMenu } from './feature-date-actions/more-actions-dropbar';

interface AttendanceTableColumnsProps {
	handleSelectAttendanceDay: (day: FormattedAttendanceDate) => void;
	attendancesDay: string;
}

export function attendanceTableColumns({
	handleSelectAttendanceDay,
	attendancesDay,
}: AttendanceTableColumnsProps) {
	const { t } = useTranslation();
	const { days } = useAttendanceDaysStore();
	const { attendanceStudents, updateAttendanceStudent } =
		useAttendanceActionsStore();
	const tableScrollRef = useRef<HTMLButtonElement | null>(null);
	const dynamicColumns = Object.keys(days?.formattedAttendanceDates || {});

	// Create a derived state that combines server data and local changes
	const [localAttendanceChanges, setLocalAttendanceChanges] = useState<
		Record<string, AttendanceStatusEnum>
	>({});

	// Create a composite state that prioritizes local changes over server data
	const getCurrentAttendanceData = (studentId: string, dateId?: string) => {
		const compositeKey = dateId ? `${studentId}-${dateId}` : studentId;

		// First check for local changes
		if (localAttendanceChanges[compositeKey]) {
			return localAttendanceChanges[compositeKey];
		}

		// Then check server data
		const serverRecord = attendanceStudents.find(
			(item) =>
				item.student_id === studentId && (dateId ? item.id === dateId : !item.id),
		);

		return serverRecord?.attendance_type;
	};

	const handleClick = (
		type: AttendanceStatusEnum,
		student: AttendanceStudentType,
		date?: StudentAttendance,
	) => {
		const compositeKey = date?.id
			? `${student.student_id}-${date.id}`
			: student.student_id;

		// Immediately update local state for instant UI feedback
		setLocalAttendanceChanges((prev) => ({
			...prev,
			[compositeKey]: type,
		}));

		updateAttendanceStudent(student, type, date);
	};

	useLayoutEffect(() => {
		if (tableScrollRef.current) {
			tableScrollRef.current.scrollIntoView({
				behavior: 'smooth',
				block: 'nearest',
				inline: 'center',
			});
		}
	}, [attendancesDay]);

	const renderAttendanceButton = (
		type: AttendanceStatusEnum,
		student: AttendanceStudentType,
		date?: StudentAttendance,
	) => {
		const defaultActive = date?.attendance_type;

		const currentType = getCurrentAttendanceData(student.student_id, date?.id);

		const isActive = currentType ? currentType === type : defaultActive === type;

		return (
			<button
				key={type}
				type="button"
				onClick={() => handleClick(type, student, date)}
				className={cn(
					'flex text-xs items-center justify-center border px-4 rounded-full py-[2px]',
					buttonStyles[type].base,
					{
						[buttonStyles[type].active]: isActive,
					},
				)}
			>
				{type === AttendanceStatusEnum.PRESENT
					? t('Keldi')
					: type === AttendanceStatusEnum.ABSENT
						? t('Kelmadi')
						: t('Kechikdi')}
			</button>
		);
	};

	const columns: ExtendedColumnDef<ExtendedColumnType, string>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: '№',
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
				const s = row.original?.student?.student;
				return (
					<StudentNameCell firstName={s?.first_name} lastName={s?.last_name} />
				);
			},
		},

		...dynamicColumns.map((key, i) => {
			const columnId = i + 2;
			const dayInfo = days?.formattedAttendanceDates[key];
			const statusColor = getStatusColor(dayInfo, key);

			const isActive = attendancesDay === key;

			const renderHeader = (onClick?: () => void) => () => (
				<div className="flex flex-col items-center gap-0.5">
					<button
						type="button"
						disabled={isCancelledOrMoved(dayInfo?.status as string)}
						className={cn(
							'w-full rounded-lg px-2 py-1 text-center text-xs transition-all duration-200',
							isActive
								? 'bg-emerald-100 font-bold text-emerald-800 shadow-sm dark:bg-emerald-900/40 dark:text-emerald-300'
								: 'hover:bg-muted/80',
						)}
						style={{
							color: isActive ? undefined : statusColor,
						}}
						ref={key === attendancesDay ? tableScrollRef : undefined}
						onClick={onClick}
					>
						{formatDateAttendanceLecture(key)}
					</button>
					{!dayInfo && <MoreActionsDropdownMenu currentDate={key} />}
					{dayInfo?.description && (
						<CancelLectureNotify
							description={dayInfo.description}
							fallback={getCanceledLectureNotifyFeedback(dayInfo.status!)}
						/>
					)}
				</div>
			);

			if (!dayInfo) {
				return {
					cellId: `${columnId}`,
					accessorKey: key,
					header: renderHeader(() =>
						toast.error(t('Bu kun uchun yoqlama yaratilmagan')),
					),
					width: 100,
					cell: () => <Circle />,
				};
			}

			if (key !== attendancesDay) {
				return {
					cellId: `${columnId}`,
					accessorKey: key,
					header: renderHeader(() => handleSelectAttendanceDay(dayInfo)),
					width: 100,
					cell: ({ row }: CellContext<ExtendedColumnType, string>) => {
						const date = row.original[key];
						return date ? (
							<AttendanceIcon
								attendance_type={(date as StudentAttendance).attendance_type}
							/>
						) : (
							<Circle />
						);
					},
				};
			}

			return {
				cellId: `${columnId}`,
				accessorKey: key,
				header: renderHeader(),
				width: 250,
				cell: ({ row }: CellContext<ExtendedColumnType, string>) => {
					const student = row.original.student;
					const date = row.original[key] as StudentAttendance;
					const startedAt = student?.started_date;
					const isBeforeStartDate =
						startedAt && !date && new Date(startedAt) > new Date(dayInfo.date);

					if (isBeforeStartDate) {
						return (
							<div className="mx-auto flex w-full flex-col items-center gap-1 rounded-lg bg-muted/40 px-2 py-1.5 text-center text-xs text-muted-foreground">
								<span>{t('Talaba ushbu sanada faollashtirilmagan')}</span>
								<span className="font-semibold">
									{formatCreatedAtWithTimeMinutes(startedAt)}
								</span>
							</div>
						);
					}

					if (student?.status_in_group === 'NOT_ACTIVE') {
						return (
							<div className="mx-auto flex w-full flex-col items-center gap-1 rounded-lg bg-muted/40 px-2 py-1.5 text-center text-xs text-muted-foreground">
								<p>{t('Talaba ushbu sanada faollashtirilmagan')}</p>
							</div>
						);
					}

					return (
						<div className="flex w-full items-center justify-center gap-1.5 mx-auto">
							{[
								AttendanceStatusEnum.PRESENT,
								AttendanceStatusEnum.ABSENT,
								AttendanceStatusEnum.LATE,
							].map((type) => renderAttendanceButton(type, student, date))}
						</div>
					);
				},
			};
		}),
	];

	return columns;
}
