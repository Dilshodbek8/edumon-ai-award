import {
	Clock,
	DoorOpenIcon,
	Minus,
	MoreVertical,
	Users2Icon,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import {
	Button,
	Calendar,
	Card,
	CardContent,
	ExternalLink3,
	LectureCard,
	Loader,
} from '@esm-front/shared-ui';

import { useStudentStatControllerGetStudyDays } from '@esm-front/shared';
import { scheduleInterfaceIcon } from '@esm-front/shared-ui';
import type {
	StudentClassDaysType,
	StudentStudyDaysResult,
} from '@esm-front/shared/types';
import { isDataUndefinedOrEmptyArray } from '@esm-front/shared/utils';
import { getDayOptions } from '@esm-front/shared/variables';
import { useQueryStates } from 'nuqs';
import { dashboardSearchParams } from '../../../../hooks/query-params';
import { routePaths } from '../../../../routes/route-paths';
import { useStudentStore } from '../../../../store/student-store';
import { ClassDaysDialog } from './class-days-modal';
import { EmptyLectures } from './empty-lectures';

export function UpcomingLecturesSection() {
	const { t } = useTranslation();
	const { studentData } = useStudentStore();
	const [queryParams] = useQueryStates(dashboardSearchParams);

	const [date, setDate] = useState<Date | undefined>(new Date());
	const [selectedClassDays, setSelectedClassDays] = useState<any[] | null>(null);
	const [isDialogOpen, setIsDialogOpen] = useState(false);

	const params = useMemo(
		() => ({
			student_id: studentData?.student_id!,
			date: date ? date.toISOString() : undefined,
			group_id: queryParams?.group_id ?? undefined,
		}),
		[studentData?.student_id, date, queryParams?.group_id],
	);

	const classDays = getDayOptions(t);

	const { data, isLoading } = useStudentStatControllerGetStudyDays<
		Array<StudentStudyDaysResult>
	>(studentData?.student_id!, params, {
		query: {
			enabled: !!studentData?.student_id,
			queryKey: ['student/study-days', params],
		},
	});

	const handleOpenDialog = (days: StudentClassDaysType[]) => {
		setSelectedClassDays(days);
		setIsDialogOpen(true);
	};

	const renderClassDays = (days: StudentClassDaysType[], maxVisible = 1) => {
		if (!days || days.length === 0) return null;

		const visibleDays = days.slice(0, maxVisible);
		const hasMoreDays = days.length > maxVisible;

		return (
			<div className="flex items-center gap-2">
				{visibleDays.map((day) => (
					<div
						key={day?.id}
						className="flex items-center justify-between text-sm gap-1"
					>
						<div className="flex items-center gap-1 text-muted-foreground">
							<Clock className="h-3.5 w-3.5" />
							<span className="text-sm">{day?.start_time}</span>
							<Minus className="h-3 w-3" />
							<span className="text-sm">{day?.end_time}</span>
						</div>
					</div>
				))}

				{hasMoreDays && (
					<Button
						size="icon"
						onClick={(e) => {
							e.preventDefault();
							e.stopPropagation();
							handleOpenDialog(days);
						}}
						type="button"
						variant="outline"
						className="flex shadow-none [&_svg:not([class*='size-'])]:size-4 items-center gap-1 h-max text-primary absolute -top-2 -right-2 bg-transparent w-max border-none hover:bg-transparent dark:bg-transparent dark:hover:bg-transparent"
					>
						<MoreVertical className="h-3 w-3" />
					</Button>
				)}
			</div>
		);
	};

	return (
		<>
			<Card className="overflow-hidden shadow-none border-none rounded-none h-full">
				<CardContent className="p-0">
					<div className="flex items-center justify-between px-4 my-6">
						<h3 className="font-medium text-sm">{t('Yaqinlashayotgan darslar')}</h3>
						<Link
							to={routePaths.schedule}
							className="flex items-center gap-1 text-sm hover:underline hover:text-primary group"
						>
							{t("Jadvaldan ko'rish")}
							<ExternalLink3
								width={9}
								height={9}
								className="ml-1 group-hover:text-primary"
							/>
						</Link>
					</div>

					<div className="p-4 bg-background">
						<div className="mb-4 flex justify-center border rounded-xl overflow-hidden">
							<Calendar mode="single" selected={date} onSelect={setDate} />
						</div>

						{isDataUndefinedOrEmptyArray(data) ? (
							<EmptyLectures />
						) : isLoading ? (
							<div className="h-48 flex items-center justify-center flex-col gap-4 backdrop-blur-md">
								<Loader className="text-primary animate-spin" />
								<span className="text-sm">{t('Yuklanmoqda...')}</span>
							</div>
						) : (
							<div className="space-y-3">
								{data?.map((element) => {
									return (
										<LectureCard
											navigateURL={`${routePaths.groups}/${element?.group?.id}`}
											key={element?.group?.id}
											title={element?.group?.name}
											instructor={`${studentData?.first_name} ${studentData?.last_name}`}
											eventScheduleIcon={scheduleInterfaceIcon}
											lectureCardFooterElement={
												<div className="mt-2 flex gap-3 items-center overflow-x-auto w-full no-scrollbar">
													<div className="flex items-center gap-2">
														<div className="flex items-center gap-1 text-muted-foreground min-w-max">
															<DoorOpenIcon className="h-3.5 w-3.5" />
															<span className="text-sm">{element?.group?.room?.name}</span>
														</div>
														{renderClassDays(element?.group?.class_days || [])}
													</div>
													<div className="flex items-center gap-1 text-muted-foreground min-w-max">
														<Users2Icon className="h-3.5 w-3.5" />
														<span className="text-sm">{element?.group?.name}</span>
													</div>
												</div>
											}
										/>
									);
								})}
							</div>
						)}
					</div>
				</CardContent>
			</Card>

			<ClassDaysDialog
				open={isDialogOpen}
				onOpenChange={setIsDialogOpen}
				classDays={selectedClassDays || []}
				classDayOptions={classDays}
			/>
		</>
	);
}
