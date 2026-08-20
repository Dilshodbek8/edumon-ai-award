import {
	useAutoCoinControllerGetResource,
	useGroupControllerFindOne,
	useStudentAndGroupControllerGetAttendanceDays,
} from '@esm-front/shared';
import { parseAsString, useQueryState } from 'nuqs';
import {
	DynamicBreadcrumbs,
	EllipsesText,
	FullScreenLoader,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
	Wrapper,
} from '@esm-front/shared-ui';
import { GroupOfStudentEnum } from '@esm-front/shared/enum';
import type {
	AttendanceStudentType,
	AttendanceData,
	ResultSingleGroupData,
	StudentAttendance,
	TAutoCoin,
} from '@esm-front/shared/types';
import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useParams } from 'react-router-dom';
import useAutoCoinStore from '../../../../store/useAutoCoinStore';
import useUserStore from '../../../../store/useUserDataStore';
import AiReports from './_tabs/ai-reports';
import AssignTeacher from './_tabs/assign-teacher';
import Attendance from './_tabs/attendance/attendance-instance';
import GroupDiscount from './_tabs/group-discount';
import GroupHistory from './_tabs/group-history';
import GroupNotes from './_tabs/group-notes';
import GroupStudents from './_tabs/group-students';
import ScoreActivity from './_tabs/score-activity';
import ScoreHomeworks from './_tabs/score-homeworks';
import ScorePractice from './_tabs/score-practice';
import useGroupInfo from './_shared/store/use-group-info';
import useAttendanceDaysStore from './_shared/store/useAttendanceDaysStore';
import VocabularyLiveGames from './_tabs/vocabulary-live-games';

const components = {
	attendance: Attendance,
	students: GroupStudents,
	homeworks: ScoreHomeworks,
	activity: ScoreActivity,
	practice: ScorePractice,
	discount: GroupDiscount,
	groupHistory: GroupHistory,
	comments: GroupNotes,
	assignedTeachers: AssignTeacher,
	aiReports: AiReports,
	liveGames: VocabularyLiveGames,
};

export type ExtendedColumnType = {
	[key: string]: StudentAttendance | AttendanceStudentType | null | string;
	student: AttendanceStudentType;
};

const renderTabContent = (tab: string) => {
	const Component = components[tab as keyof typeof components];
	if (!Component) return null;

	return <Component />;
};

function GroupSingle() {
	const { t } = useTranslation();
	const { id } = useParams<{ id: string }>();
	const { data, isLoading } = useGroupControllerFindOne<ResultSingleGroupData>(
		id!,
		undefined,
		{
			query: {
				enabled: !!id,
			},
		},
	);
	const [fromDate] = useQueryState('fromDate', parseAsString);
	const [activeContent, setActiveContent] = useQueryState(
		'activeContent',
		parseAsString,
	);
	const { setGroupInfo } = useGroupInfo();
	const location = useLocation();

	const { setDays } = useAttendanceDaysStore();

	const queryOptions = {
		group_id: id!,
		from_date: fromDate ?? undefined,
	};

	const {
		isLoading: isLoadingDays,
		refetch,
		data: days,
	} = useStudentAndGroupControllerGetAttendanceDays<AttendanceData>(
		queryOptions,
		{
			query: {
				enabled: !!id,
				queryKey: ['attendance-info', queryOptions],
				staleTime: 1000 * 60 * 60, // 1 hour
				gcTime: 1000 * 60 * 60, // 1 hour
			},
		},
	);

	useEffect(() => {
		if (days) setDays(days);
	}, [days]);

	async function fetchDays() {
		const { data } = await refetch();
		if (data) setDays(data);
	}

	useEffect(() => {
		fetchDays();
	}, [fromDate]);

	const groupSections = [
		{ title: t('Davomat'), value: 'attendance' },
		{ title: t('Talabalar'), value: 'students' },
		{ title: t('Uy vazifalar'), value: 'homeworks' },
		{ title: t('Faolligi'), value: 'activity' },
		{ title: t('Amaliyot'), value: 'practice' },
		{ title: t("Interaktiv o'yinlar"), value: 'liveGames' },
		{ title: t('Chegirmalar'), value: 'discount' },
		{ title: t('Tarix'), value: 'groupHistory' },
		{ title: t('Izohlar'), value: 'comments' },
		{ title: t("O'zgargan o'qituvchilar"), value: 'assignedTeachers' },
		{ title: t('AI Tahlili'), value: 'aiReports' },
	];
	const { userData } = useUserStore();

	const availableSections = useMemo(() => {
		if (data?.status === GroupOfStudentEnum.ACTIVE) return groupSections;
		const ignored = [
			'attendance',
			'homeworks',
			'activity',
			'practice',
			'discount',
			'comments',
			'assignedTeachers',
			'aiReports',
			'liveGames',
		];
		return groupSections.filter((section) => !ignored.includes(section.value));
	}, [data?.status, groupSections]);

	const queryOptionsAutoCoin = {
		branch_id: userData?.active_branch_id as string,
		page: 0,
		take: 100,
	};
	const { setAutoCoinData } = useAutoCoinStore();
	const { data: autoCoinData } = useAutoCoinControllerGetResource<{
		data: TAutoCoin[];
	}>(
		{
			branch_id: userData?.active_branch_id as string,
			page: queryOptionsAutoCoin.page.toString(),
			take: queryOptionsAutoCoin.take.toString(),
		},
		{
			query: {
				queryKey: ['auto-coin', queryOptionsAutoCoin],
				enabled: !!userData?.active_branch_id,
			},
		},
	);

	useEffect(() => {
		if (autoCoinData) {
			setAutoCoinData(autoCoinData?.data);
		}
	}, [autoCoinData]);

	useEffect(() => {
		if (data) {
			setGroupInfo(data);
		}
	}, [data]);

	if (isLoading || isLoadingDays) return <FullScreenLoader />;

	const defaultTab =
		data?.status === GroupOfStudentEnum.ACTIVE ? 'attendance' : 'students';

	return (
		<>
			<div className="p-4">
				<DynamicBreadcrumbs
					items={[
						{ link: '/groups', title: t('Guruhlar') },
						{ link: location.pathname, title: data?.name! },
					]}
				/>
			</div>

			<Wrapper>
				<div className="flex flex-col items-start justify-between gap-2 md:flex-row md:items-center">
					<EllipsesText
						side="bottom"
						align="center"
						name={data?.name!}
						className="max-w-2xl font-medium text-xl"
					/>
				</div>

				<Tabs
					onValueChange={(value) => setActiveContent(value)}
					value={activeContent || defaultTab}
				>
					<div className="my-2 overflow-hidden">
						<TabsList className="flex items-start justify-start overflow-y-hidden responsive-mobile:overflow-x-auto md:w-max w-full">
							{availableSections.map(({ title, value }) => (
								<TabsTrigger key={value} value={value}>
									{title}
								</TabsTrigger>
							))}
						</TabsList>
					</div>

					{availableSections.map(({ value }) => (
						<TabsContent key={value} value={value}>
							{renderTabContent(value)}
						</TabsContent>
					))}
				</Tabs>
			</Wrapper>
		</>
	);
}

export default GroupSingle;
