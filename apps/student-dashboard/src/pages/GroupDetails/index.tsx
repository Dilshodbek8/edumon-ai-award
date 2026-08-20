import {
	useStudentAndGroupControllerGetStudentActivenessStat,
	useStudentAndGroupControllerGetStudentGroupThemes,
} from '@esm-front/shared';
import {
	Button,
	Calendar,
	Card,
	CardContent,
	type DateRange,
	DynamicBreadcrumbs,
	Wrapper,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import { AttendanceStatusEnum } from '@esm-front/shared/enum';
import type {
	StudentActivenessType,
	StudentGroupThemes,
} from '@esm-front/shared/types';
import { getDefaultDateRange } from '@esm-front/shared/utils';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { format } from 'date-fns';
import { RotateCcw } from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useParams } from 'react-router-dom';
import { routePaths } from '../../routes/route-paths';
import { useStudentStore } from '../../store/student-store';
import StudentGroupBalanceBarChart from './_components/balance-chart';
import { LectureMaterials } from './_components/lecture-meterials';

const ATTENDANCE_STATS = [
	{
		key: 'present',
		label: 'Keldi',
		borderColor: 'border-emerald-400 dark:border-emerald-600',
		bgColor: 'bg-emerald-50 dark:bg-emerald-900/30',
		hoverColor: 'hover:bg-emerald-700/20',
		skeletonBorder: 'border-emerald-400/30',
		skeletonBg: 'bg-emerald-50/30',
	},
	{
		key: 'late',
		label: 'Kechikdi',
		borderColor: 'border-amber-400 dark:border-amber-600',
		bgColor: 'bg-amber-50 dark:bg-amber-900/30',
		hoverColor: 'hover:bg-amber-700/20',
		skeletonBorder: 'border-amber-400/30',
		skeletonBg: 'bg-amber-50/30',
	},
	{
		key: 'absent',
		label: 'Kelmadi',
		borderColor: 'border-rose-200 dark:border-rose-700',
		bgColor: 'bg-rose-50 dark:bg-rose-900/30',
		hoverColor: 'hover:bg-rose-700/20',
		skeletonBorder: 'border-rose-200/30',
		skeletonBg: 'bg-rose-50/30',
	},
] as const;

type AttendanceCounts = Record<
	(typeof ATTENDANCE_STATS)[number]['key'],
	number
>;

const AttendanceStatsSkeleton = () => (
	<div className="flex items-center gap-1 sm:gap-2 border-t mt-3 pt-3">
		{ATTENDANCE_STATS.map(({ key, skeletonBorder, skeletonBg }) => (
			<Button
				key={key}
				className={`${skeletonBorder} ${skeletonBg} border-2 flex-col min-h-14 sm:min-h-16 w-full items-start p-2 sm:p-3 cursor-default`}
				disabled
			>
				<div className="h-3 sm:h-4 w-10 sm:w-12 bg-gray-200 rounded animate-pulse" />
				<div className="h-5 sm:h-6 w-6 sm:w-8 bg-gray-200 rounded animate-pulse mt-1" />
			</Button>
		))}
	</div>
);

const AttendanceStats = ({
	counts,
	t,
}: {
	counts: AttendanceCounts;
	t: (key: string) => string;
}) => (
	<div className="flex items-center gap-1 sm:gap-2 border-t dark:border-gray-700 mt-3 pt-3">
		{ATTENDANCE_STATS.map(({ key, label, borderColor, bgColor, hoverColor }) => (
			<Button
				key={key}
				className={`${borderColor} ${bgColor} ${hoverColor} border-2 flex-col min-h-14 sm:min-h-16 w-full items-start p-2 sm:p-3`}
			>
				<span className="text-xs sm:text-sm font-normal text-gray-800 dark:text-gray-200">
					{t(label)}
				</span>
				<span className="font-semibold text-base sm:text-lg text-gray-800 dark:text-gray-100">
					{counts[key]}
				</span>
			</Button>
		))}
	</div>
);

const ThemesSkeleton = () => (
	<Card className="mt-2">
		<CardContent>
			{Array.from({ length: 3 }, (_, index) => (
				<div
					key={index}
					className="my-2 animate-pulse rounded-md border bg-white p-4 shadow-sm dark:bg-background"
				>
					<div className="space-y-2">
						<div className="h-4 w-full rounded bg-gray-200 dark:bg-gray-700" />
						<div className="h-4 w-5/6 rounded bg-gray-200 dark:bg-gray-700" />
					</div>
				</div>
			))}
		</CardContent>
	</Card>
);

const StudentGroupDetails = () => {
	const { t } = useTranslation();
	const { studentData } = useStudentStore();
	const location = useLocation();
	const { id: groupId } = useParams<{ id: string }>() as { id: string };
	const [groupName] = useQueryState('groupName', parseAsString);

	const defaultDateRange = useMemo(() => getDefaultDateRange(), []);
	const [dateRange, setDateRange] = useState<DateRange | null>({
		from: defaultDateRange.from_date,
		to: defaultDateRange.to_date,
	});

	const isDateRangeModified =
		dateRange?.from?.getTime() !== defaultDateRange.from_date.getTime() ||
		dateRange?.to?.getTime() !== defaultDateRange.to_date.getTime();

	const resetDateRange = () => {
		setDateRange({
			from: defaultDateRange.from_date,
			to: defaultDateRange.to_date,
		});
	};

	const { data: themes, isLoading: themesLoading } =
		useStudentAndGroupControllerGetStudentGroupThemes<Array<StudentGroupThemes>>(
			{
				group_id: groupId,
				student_id: studentData?.student_id!,
			},
			{
				query: {
					enabled: !!groupId && !!studentData?.student_id,
					queryKey: ['student-group/themes', groupId, studentData?.student_id],
				},
			},
		);

	const activenessParams = useMemo(
		() => ({
			take: TAKE_DATA_LIMIT,
			page: PAGE_START,
			branch_id: studentData?.active_branch_id as string,
			student_id: studentData?.student_id as string,
			group_id: groupId,
			from_date: dateRange?.from?.toISOString(),
			to_date: dateRange?.to?.toISOString(),
		}),
		[studentData?.active_branch_id, studentData?.student_id, groupId, dateRange],
	);

	const { data: studentActivates, isLoading } =
		useStudentAndGroupControllerGetStudentActivenessStat<
			APIResponse<StudentActivenessType>
		>(activenessParams, {
			query: {
				queryKey: ['student-activates', activenessParams],
				enabled:
					!!studentData?.active_branch_id && !!studentData?.student_id && !!groupId,
			},
		});

	const attendanceCounts = useMemo<AttendanceCounts>(() => {
		const initial: AttendanceCounts = { present: 0, late: 0, absent: 0 };
		if (!studentActivates?.data) return initial;

		return studentActivates.data.reduce((acc, { attendance_type }) => {
			if (attendance_type === AttendanceStatusEnum.PRESENT) acc.present++;
			else if (attendance_type === AttendanceStatusEnum.LATE) acc.late++;
			else if (attendance_type === AttendanceStatusEnum.ABSENT) acc.absent++;
			return acc;
		}, initial);
	}, [studentActivates?.data]);

	const selectedRangeText = useMemo(() => {
		const fromText = dateRange?.from ? format(dateRange.from, 'PP') : '';
		const toText = dateRange?.to ? format(dateRange.to, 'PP') : '';
		return `${fromText} - ${toText}`;
	}, [dateRange]);

	const breadcrumbItems = [
		{ title: t('Guruhlar'), link: routePaths.groups },
		{ title: groupName as string, link: location.pathname },
	];

	return (
		<>
			<div className="mx-2 my-3 sm:m-4 flex flex-wrap gap-2 justify-between items-center">
				<DynamicBreadcrumbs items={breadcrumbItems} />
				{isDateRangeModified && (
					<Button
						icon={<RotateCcw className="size-4 mr-1" />}
						onClick={resetDateRange}
						variant="outline"
						size="sm"
						className="text-xs sm:text-sm"
					>
						{t('Standartga qaytarish')}
					</Button>
				)}
			</div>

			<Wrapper className="shadow-xl p-2 sm:p-4">
				<div className="flex flex-col lg:flex-row justify-between gap-3 sm:gap-4 items-stretch lg:items-start">
					<StudentGroupBalanceBarChart
						isLoading={isLoading}
						selectedRange={selectedRangeText}
						studentActivates={studentActivates as APIResponse<StudentActivenessType>}
					/>

					<div className="w-full lg:w-max border rounded-md p-2 shadow-sm lg:max-w-xs mx-auto lg:mx-0">
						<Calendar
							mode="range"
							selected={{ from: dateRange?.from, to: dateRange?.to }}
							onSelect={(selected) => {
								if (selected) {
									setDateRange({ from: selected.from!, to: selected.to! });
								}
							}}
							className="h-full w-full flex justify-center"
						/>
						{isLoading ? (
							<AttendanceStatsSkeleton />
						) : (
							<AttendanceStats counts={attendanceCounts} t={t} />
						)}
					</div>
				</div>

				{themesLoading ? (
					<ThemesSkeleton />
				) : (
					<LectureMaterials materials={themes!} />
				)}
			</Wrapper>
		</>
	);
};

export default StudentGroupDetails;
