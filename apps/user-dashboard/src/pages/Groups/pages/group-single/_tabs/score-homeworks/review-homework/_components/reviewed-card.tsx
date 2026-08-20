import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
	Badge,
	Button,
	Card,
	Input,
	cn,
} from '@esm-front/shared-ui';
import { useUpdateStudentHomeworkScore } from '@esm-front/shared/hooks';
import type {
	AttendanceStudentType,
	StudentAttendance,
	StudentGroupThemesHomeworkType,
} from '@esm-front/shared/types';
import {
	capitalize,
	formatCreatedAt,
	formatNumberWithSpace,
} from '@esm-front/shared/utils';
import { useQueryClient } from '@tanstack/react-query';
import {
	ClipboardCheck,
	File,
	FileText,
	Save,
	Sigma,
	User,
} from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import { useEffect, useMemo, useState, type FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import useAttendanceDaysStore from '../../../../_shared/store/useAttendanceDaysStore';
import { checkDeadlineOverYet } from '../utils/deadline-over';

const getSubmissionTypeIcon = (submissionType: string) => {
	switch (submissionType) {
		case 'TEST':
			return <ClipboardCheck className="h-4 w-4" />;
		case 'TEXT':
			return <FileText className="h-4 w-4" />;
		case 'FILE':
			return <File className="h-4 w-4" />;
		default:
			return <FileText className="h-4 w-4" />;
	}
};

interface Props {
	item: StudentGroupThemesHomeworkType;
}

export const ReviewSubmittedHomeworkCard: FC<Props> = ({ item }) => {
	const { t, i18n } = useTranslation();
	const queryClient = useQueryClient();
	const { days } = useAttendanceDaysStore();
	const [studentIdParam, setStudentIdParam] = useQueryState(
		'studentId',
		parseAsString,
	);
	// The lecture/attendance date being reviewed — this is the
	// `students_attendance_date_id` the final score is saved against.
	const [reviewHomework] = useQueryState('reviewHomework', parseAsString);
	const [accordionValue, setAccordionValue] = useState<string>('');

	const { student, homeworks } = item;

	useEffect(() => {
		if (studentIdParam && studentIdParam === student.id.toString()) {
			setAccordionValue(`student-${student.id}`);
		}
	}, [studentIdParam, student.id]);

	const handleAccordionChange = (value: string) => {
		setAccordionValue(value);

		if (value) {
			const studentId = value.replace('student-', '');
			setStudentIdParam(studentId);
		} else {
			setStudentIdParam(null);
		}
	};

	const submittedCount = homeworks?.filter((hw) => hw.has_submitted).length || 0;
	const totalHomeworks = homeworks?.length || 0;
	const totalScore = homeworks?.reduce((sum, hw) => sum + hw.score, 0) || 0;
	const hasOverdueHomework = homeworks?.some((hw) =>
		checkDeadlineOverYet(hw?.homework?.deadline!, hw?.homework?.has_deadline!),
	);

	// System-suggested final score: average across ALL assigned homeworks
	// (unsubmitted/unscored count as 0). Shown as info only. `score_for_homework`
	// is an integer column, so the editable default is the rounded average while
	// the precise average is shown alongside.
	const averageScore = totalHomeworks > 0 ? totalScore / totalHomeworks : 0;
	const averageDisplay = Number.isInteger(averageScore)
		? String(averageScore)
		: averageScore.toFixed(1);

	// The already-saved final score for this student on this lecture date lives in
	// the attendance `days` store (the same source the score table reads) as
	// `score_for_homework`. Look it up so the header and the input reflect a saved
	// value instead of always falling back to the average. The store is refreshed
	// by the `['attendance-info']` query, which we invalidate after each save.
	const savedScore = useMemo<number | undefined>(() => {
		if (!reviewHomework) return undefined;
		if (!days?.formattedAttendanceDates || !days?.studentsAttendances)
			return undefined;
		const dateKey = Object.keys(days.formattedAttendanceDates).find(
			(key) => days.formattedAttendanceDates[key]?.id === reviewHomework,
		);
		if (!dateKey) return undefined;
		const row = days.studentsAttendances.find((r) => {
			const att = r.student as AttendanceStudentType | undefined;
			return att?.student_id === student.id || att?.student?.id === student.id;
		});
		const cell = row?.[dateKey] as StudentAttendance | undefined;
		return cell?.score_for_homework;
	}, [
		days?.formattedAttendanceDates,
		days?.studentsAttendances,
		reviewHomework,
		student.id,
	]);

	// Saved value wins when present (> 0); otherwise suggest the rounded average.
	const effectiveFinalScore =
		savedScore && savedScore > 0 ? savedScore : Math.round(averageScore);

	const [finalScore, setFinalScore] = useState<string>(
		String(effectiveFinalScore),
	);

	// Re-sync the input when the saved score arrives or changes — e.g. after the
	// attendance query refetches following a save, or when the store first loads.
	useEffect(() => {
		setFinalScore(String(effectiveFinalScore));
	}, [effectiveFinalScore]);

	const { mutate: saveFinalScore, isPending: isSavingFinalScore } =
		useUpdateStudentHomeworkScore();

	const handleSaveFinalScore = () => {
		if (!reviewHomework) return;
		const parsed = Number(finalScore);
		if (!Number.isFinite(parsed) || parsed < 0) {
			toast.error(t('Yaroqli ball kiriting'));
			return;
		}
		saveFinalScore(
			{
				student_id: String(student.id),
				students_attendance_date_id: reviewHomework,
				score: Math.round(parsed),
			},
			{
				onSuccess: () => {
					toast.success(t('Yakuniy ball saqlandi'));
					queryClient.invalidateQueries({ queryKey: ['attendance-info'] });
				},
				onError: () => toast.error(t('Yakuniy ballni saqlashda xatolik')),
			},
		);
	};

	return (
		<Card className="mb-4 rounded-lg bg-background shadow-sm">
			<Accordion
				type="single"
				collapsible
				className="w-full"
				value={accordionValue}
				onValueChange={handleAccordionChange}
			>
				<AccordionItem value={`student-${student.id}`} className="border-none">
					<AccordionTrigger className="px-4 py-4 hover:no-underline">
						<div className="flex items-center justify-between w-full mr-4">
							<div className="flex items-center space-x-3">
								<div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
									<User className="h-6 w-6 text-gray-500 dark:text-gray-200" />
								</div>
								<div className="text-left">
									<h3 className="font-medium">{`${student?.first_name} ${student?.last_name}`}</h3>
									<div className="flex items-center space-x-2 text-sm text-gray-500">
										<span>
											{submittedCount}/{totalHomeworks} {t('yuborilgan')}
										</span>
										{hasOverdueHomework && (
											<Badge variant="destructive" className="text-xs">
												{t("Muddati o'tgan")}
											</Badge>
										)}
									</div>
								</div>
							</div>
							<div className="text-right">
								<div className="font-medium text-lg tabular-nums">
									{formatNumberWithSpace(effectiveFinalScore)} {t('ball')}
								</div>
								<div className="text-gray-500 text-sm">
									{savedScore && savedScore > 0
										? t('Yakuniy ball')
										: `${totalHomeworks} ${t('vazifa')}`}
								</div>
							</div>
						</div>
					</AccordionTrigger>
					<AccordionContent className="px-4 pb-4">
						<div className="space-y-3">
							{homeworks?.map((homework) => (
								<div
									key={homework.id}
									className={cn('rounded-lg border p-3 bg-gray-50 dark:bg-gray-900/50', {
										'opacity-50': checkDeadlineOverYet(
											homework?.homework?.deadline!,
											homework?.homework?.has_deadline!,
										),
									})}
								>
									<div className="flex items-center justify-between mb-2">
										<div className="flex items-center space-x-2">
											<div className="flex items-center space-x-1 text-gray-500">
												{getSubmissionTypeIcon(
													homework?.homework?.submission_type || 'TEXT',
												)}
												<span className="text-xs font-medium">
													{capitalize(homework?.homework?.submission_type || 'TEXT')}
												</span>
											</div>
											<span
												className={cn('text-sm font-medium', {
													'text-green-500': homework?.has_submitted,
													'text-red-500': !homework?.has_submitted,
												})}
											>
												{homework?.has_submitted
													? t('Uyga vazifa yuborilgan')
													: t('Uyga vazifa yuborilmagan')}
											</span>
										</div>
										<div className="text-right">
											<div className="font-medium">
												{formatNumberWithSpace(homework.score)} {t('ball')}
											</div>
										</div>
									</div>

									<div className="text-gray-500 text-sm mb-3">
										{formatCreatedAt(homework.created_at, i18n.language)}
									</div>

									<div className="flex items-center justify-between">
										<div>
											{/* "Graded" = the teacher marked it (graded_at is set on every
											    mark, incl. a legitimate 0). Fall back to score>0 for grades
											    saved before graded_at existed. */}
											{(homework as { graded_at?: string | Date | null }).graded_at ||
											homework.score > 0 ? (
												<Badge variant="default">{t('Tekshirildi')}</Badge>
											) : (
												<Badge variant="destructive">{t("Ball qo'yilmagan")}</Badge>
											)}
										</div>
										<Link
											aria-disabled={!homework?.has_submitted}
											to={`/groups/scoring-homework/${homework?.id}`}
											className={cn(
												'inline-flex items-center font-medium text-purple-600 text-sm hover:text-purple-700',
												{
													'cursor-not-allowed opacity-50': !homework?.has_submitted,
												},
											)}
										>
											{t('Tekshirish')}
											<svg
												className="ml-1 h-4 w-4"
												fill="none"
												stroke="currentColor"
												viewBox="0 0 24 24"
											>
												<path
													strokeLinecap="round"
													strokeLinejoin="round"
													strokeWidth={2}
													d="M9 5l7 7-7 7"
												/>
											</svg>
										</Link>
									</div>
								</div>
							))}
						</div>
						{/* Final score: defaults to the system-calculated average (info
							    only), editable, and persisted as score_for_homework on save. */}
						<div className="mt-4 flex flex-col gap-3 rounded-lg border border-primary/15 bg-primary/[0.04] p-4 dark:bg-primary/[0.08] sm:flex-row sm:items-center sm:justify-between">
							<div className="flex items-start gap-3">
								<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-inset ring-primary/15">
									<Sigma className="h-4 w-4" />
								</div>
								<div>
									<h4 className="text-sm font-semibold leading-tight">
										{t('Yakuniy ball')}
									</h4>
									<p className="mt-0.5 text-xs text-muted-foreground">
										{t("Tizim hisoblagan o'rtacha")}:{' '}
										<span className="font-semibold tabular-nums text-primary">
											{averageDisplay}
										</span>{' '}
										<span className="text-muted-foreground/70">
											({formatNumberWithSpace(totalScore)} / {totalHomeworks})
										</span>
									</p>
								</div>
							</div>
							<div className="flex items-center gap-2 sm:shrink-0">
								<Input
									type="number"
									min={0}
									step={1}
									value={finalScore}
									onChange={(e) => setFinalScore(e.target.value)}
									aria-label={t('Yakuniy ball')}
									className="h-9 w-24 text-center font-semibold tabular-nums"
								/>
								<Button
									type="button"
									onClick={handleSaveFinalScore}
									loading={isSavingFinalScore}
									disabled={isSavingFinalScore}
									className="h-9 gap-2 rounded-lg"
								>
									<Save className="h-4 w-4" />
									{t('Saqlash')}
								</Button>
							</div>
						</div>
					</AccordionContent>
				</AccordionItem>
			</Accordion>
		</Card>
	);
};
