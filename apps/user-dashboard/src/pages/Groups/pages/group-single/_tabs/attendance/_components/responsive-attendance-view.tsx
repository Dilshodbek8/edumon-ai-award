import {
	Avatar,
	AvatarFallback,
	Badge,
	Button,
	Card,
	CardContent,
	CardHeader,
	cn,
	Separator,
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '@esm-front/shared-ui';
import { AttendanceStatusEnum } from '@esm-front/shared/enum';
import type {
	AttendanceStudentType,
	FormattedAttendanceDate,
	StudentAttendance,
} from '@esm-front/shared/types';
import { formatCreatedAtWithTimeMinutes } from '@esm-front/shared/utils';
import { AnimatePresence, motion } from 'framer-motion';
import {
	ChevronLeftIcon,
	ChevronRightIcon,
	ChevronsLeftIcon,
	ChevronsRightIcon,
	MinusIcon,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import CancelLectureNotify, {
	getCanceledLectureNotifyFeedback,
} from '../../../_shared/components/cancel-lecture-notify';
import {
	getStatusColor,
	LESSON_COLORS,
} from '../../../_shared/constants/lesson-date-colors';
import useAttendanceDaysStore from '../../../_shared/store/useAttendanceDaysStore';
import { formatDateAttendanceLecture } from '../../../_shared/utils/format-date-smart';
import buttonStyles from '../helpers/attendance-button-styles';
import useAttendanceActionsStore from '../store/useAttendanceDateActions';
import { AttendanceIcon } from './attendance-icon';

import { MoreActionsDropdownMenu } from './feature-date-actions/more-actions-dropbar';

interface Props {
	attendancesDay: string;
	handleSelectAttendanceDay: (day: FormattedAttendanceDate) => void;
}

export default function ResponsiveAttendanceView({
	attendancesDay,
	handleSelectAttendanceDay,
}: Props) {
	const { t } = useTranslation();
	const { attendanceStudents, updateAttendanceStudent } =
		useAttendanceActionsStore();
	const { days } = useAttendanceDaysStore();
	const dynamicColumns = Object.keys(days?.formattedAttendanceDates || {});
	const [currentDateIndex, setCurrentDateIndex] = useState<number>(
		dynamicColumns.indexOf(attendancesDay) || 0,
	);

	const currentDateKey =
		dynamicColumns[currentDateIndex === -1 ? 0 : currentDateIndex];
	const dayInfo = days?.formattedAttendanceDates[currentDateKey];
	const statusColor = getStatusColor(dayInfo, currentDateKey);

	const [localAttendanceChanges, setLocalAttendanceChanges] = useState<
		Record<string, AttendanceStatusEnum>
	>({});

	const getCurrentAttendanceData = (studentId: string, dateId?: string) => {
		const compositeKey = dateId ? `${studentId}-${dateId}` : studentId;
		if (localAttendanceChanges[compositeKey]) {
			return localAttendanceChanges[compositeKey];
		}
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
		setLocalAttendanceChanges((prev) => ({
			...prev,
			[compositeKey]: type,
		}));
		updateAttendanceStudent(student, type, date);
	};

	const isPrevDisabled = currentDateIndex <= 0;
	const isNextDisabled = currentDateIndex >= dynamicColumns.length - 1;
	const isPrevTwoDisabled = currentDateIndex <= 1;
	const isNextTwoDisabled = currentDateIndex >= dynamicColumns.length - 2;

	function prevDate() {
		if (!isPrevDisabled) {
			setCurrentDateIndex(currentDateIndex - 1);
		}
	}

	function nextDate() {
		if (!isNextDisabled) {
			setCurrentDateIndex(currentDateIndex + 1);
		}
	}

	function prevTwoDates() {
		if (!isPrevTwoDisabled) {
			setCurrentDateIndex(Math.max(0, currentDateIndex - 2));
		}
	}

	function nextTwoDates() {
		if (!isNextTwoDisabled) {
			setCurrentDateIndex(
				Math.min(dynamicColumns.length - 1, currentDateIndex + 2),
			);
		}
	}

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
					'flex text-xs items-center justify-center border px-4 rounded-full py-[2px] transition-colors duration-200',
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

	return (
		<div className="w-full flex flex-col gap-4">
			{/* Date Navigator Card */}
			<Card className="overflow-hidden border-border/60 shadow-sm w-full">
				<CardHeader className="p-3 sm:p-4 bg-muted/20">
					<div className="flex items-center justify-between flex-row gap-1.5">
						<Button
							size="icon"
							variant="outline"
							onClick={prevTwoDates}
							disabled={isPrevTwoDisabled}
							className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl border-border/50 bg-transparent"
						>
							<ChevronsLeftIcon className="h-4 w-4" />
						</Button>
						<Button
							size="icon"
							variant="outline"
							onClick={prevDate}
							disabled={isPrevDisabled}
							className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl border-border/50 bg-transparent"
						>
							<ChevronLeftIcon className="h-4 w-4" />
						</Button>
						<AnimatePresence mode="wait">
							<motion.div
								key={currentDateKey}
								initial={{ opacity: 0, y: -10 }}
								animate={{ opacity: 1, y: 0 }}
								exit={{ opacity: 0, y: 10 }}
								transition={{ duration: 0.2 }}
								className="flex flex-col items-center gap-1.5 sm:gap-2 flex-grow"
							>
								<TooltipProvider>
									<Tooltip>
										<TooltipTrigger asChild>
											<h2
												style={{
													color:
														currentDateKey === attendancesDay
															? LESSON_COLORS.TODAY
															: statusColor,
												}}
												onClick={() => {
													if (dayInfo) {
														handleSelectAttendanceDay(dayInfo);
													}
												}}
												className={cn(
													'text-base sm:text-lg font-bold tracking-tight text-center',
													dayInfo ? 'cursor-pointer' : 'cursor-not-allowed',
												)}
											>
												{formatDateAttendanceLecture(currentDateKey)}
											</h2>
										</TooltipTrigger>
										{!dayInfo && (
											<TooltipContent className="text-white">
												<p className="text-sm">{t('Bu sanada davomat yaratilmagan')}</p>
											</TooltipContent>
										)}
									</Tooltip>
								</TooltipProvider>

								{!dayInfo ? (
									<MoreActionsDropdownMenu currentDate={currentDateKey} />
								) : (
									<Button
										onClick={() => handleSelectAttendanceDay(dayInfo)}
										className="mt-1 h-7 rounded-lg px-4 text-xs"
										size="sm"
									>
										{t('Tanlash')}
									</Button>
								)}
								{dayInfo?.description && (
									<CancelLectureNotify
										description={dayInfo.description}
										fallback={getCanceledLectureNotifyFeedback(dayInfo.status!)}
									/>
								)}
							</motion.div>
						</AnimatePresence>
						<Button
							size="icon"
							variant="outline"
							onClick={nextDate}
							disabled={isNextDisabled}
							className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl border-border/50 bg-transparent"
						>
							<ChevronRightIcon className="h-4 w-4" />
						</Button>
						<Button
							size="icon"
							variant="outline"
							onClick={nextTwoDates}
							disabled={isNextTwoDisabled}
							className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl border-border/50 bg-transparent"
						>
							<ChevronsRightIcon className="h-4 w-4" />
						</Button>
					</div>
					<p className="text-muted-foreground text-xs text-center mt-1">
						{t('Davomatni shakllantirish uchun sanani tanlang')}
					</p>
				</CardHeader>
			</Card>
			<AnimatePresence mode="wait">
				<motion.div
					key={currentDateKey}
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					transition={{ duration: 0.2 }}
					className="space-y-3"
				>
					{days?.studentsAttendances?.map((item, index) => {
						const student = item.student;
						const date = item[currentDateKey] as StudentAttendance;
						const startedAt = student?.started_date;
						const isBeforeStartDate =
							startedAt &&
							!date &&
							dayInfo?.date &&
							new Date(startedAt) > new Date(dayInfo.date);
						const getInitials = (firstName?: string, lastName?: string) => {
							const firstInitial = firstName ? firstName.charAt(0) : '';
							const lastInitial = lastName ? lastName.charAt(0) : '';
							return `${firstInitial}${lastInitial}`.toUpperCase();
						};

						const isStudentNotActive = student?.status_in_group === 'NOT_ACTIVE';

						return (
							<Card
								key={index}
								className="overflow-hidden border-border/60 rounded-xl shadow-sm transition-shadow hover:shadow-md"
							>
								<CardContent className="p-0">
									<div className="flex items-center justify-between p-4">
										<div className="flex items-center gap-3">
											<Avatar className="h-10 w-10 rounded-xl border border-border/40">
												<AvatarFallback className="rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 text-xs font-bold text-slate-600 dark:from-slate-800 dark:to-slate-700 dark:text-slate-300">
													{getInitials(
														student?.student?.first_name,
														student?.student?.last_name,
													)}
												</AvatarFallback>
											</Avatar>
											<div className="flex flex-col gap-0.5">
												<h3 className="font-semibold text-sm tracking-tight">
													{`${index + 1}. ${student?.student?.first_name} ${student?.student?.last_name}`}
												</h3>
												{isBeforeStartDate && (
													<Badge
														variant="outline"
														className="mt-0.5 w-fit text-[10px] text-muted-foreground border-dashed"
													>
														{t('Talaba ushbu sanada faollashtirilmagan')}
														<span className="font-medium ml-1">
															{formatCreatedAtWithTimeMinutes(startedAt)}
														</span>
													</Badge>
												)}

												{isStudentNotActive && (
													<Badge
														variant="outline"
														className="mt-0.5 w-fit text-[10px] text-muted-foreground border-dashed"
													>
														{t('Talaba ushbu sanada faollashtirilmagan')}
													</Badge>
												)}
											</div>
										</div>
										{!isBeforeStartDate && (
											<div className="flex-shrink-0">
												{date ? (
													<AttendanceIcon attendance_type={date.attendance_type} />
												) : (
													<MinusIcon className="h-5 w-5 text-muted-foreground/40" />
												)}
											</div>
										)}
									</div>
									{!isBeforeStartDate &&
										currentDateKey === attendancesDay &&
										!isStudentNotActive && (
											<div className="border-t border-border/40 bg-muted/15 px-4 py-3">
												<div className="flex gap-2 flex-wrap justify-center sm:justify-start">
													{[
														AttendanceStatusEnum.PRESENT,
														AttendanceStatusEnum.ABSENT,
														AttendanceStatusEnum.LATE,
													].map((type) => renderAttendanceButton(type, student, date))}
												</div>
											</div>
										)}
								</CardContent>
							</Card>
						);
					})}
				</motion.div>
			</AnimatePresence>
		</div>
	);
}
