import type { GeneralStatResponseType } from '@esm-front/shared/types';
import {
	BarChartIcon,
	GraduationCap,
	SquareLibrary,
	UsersRound,
} from 'lucide-react';
import { useMemo, type JSX } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import useUserStore from '../../../store/useUserDataStore';
import { getStatActualTotal } from '../utils/mapDataToChart';
import { SummaryStatCard } from './summary-stat-card';

type StatNavigateType = 'branches' | 'students' | 'groups' | 'leads';
type StatAccent = 'cyan' | 'violet' | 'emerald' | 'amber';

interface SummaryStatCardsProps {
	readonly isLoading: boolean;
	readonly statistics: GeneralStatResponseType;
}

export type GeneralSummaryStatType = {
	readonly id: number;
	readonly title: string;
	readonly value: number;
	readonly type: StatNavigateType;
	readonly accent: StatAccent;
	readonly icon: JSX.Element;
};

const ICON = { className: 'h-5 w-5', strokeWidth: 1.75 };

function StatSkeletonCard() {
	return (
		<div className="fin-card flex flex-col p-5">
			<div className="flex items-start justify-between">
				<div className="fin-skeleton h-[38px] w-[38px] rounded-[10px]" />
				<div className="fin-skeleton h-4 w-4 rounded" />
			</div>
			<div className="fin-skeleton mt-5 h-10 w-2/3" />
			<div className="fin-skeleton mt-5 h-3 w-1/2" />
		</div>
	);
}

const OverviewCardsLoadingState = () => (
	<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
		{Array(4)
			.fill(0)
			.map((_, index) => (
				<StatSkeletonCard key={`skeleton-${index}`} />
			))}
	</div>
);

export default function SummaryStatsByCards({
	statistics,
	isLoading,
}: SummaryStatCardsProps) {
	const { userData } = useUserStore();
	const { t } = useTranslation();
	const navigate = useNavigate();

	const stats = useMemo(() => {
		const baseStats: GeneralSummaryStatType[] = [
			{
				id: 1,
				title: t('Jami Filiallar'),
				value: getStatActualTotal(statistics?.branch_count),
				type: 'branches',
				accent: 'cyan',
				icon: <BarChartIcon {...ICON} />,
			},
			{
				id: 2,
				type: 'groups',
				title: t('Jami Faol Guruhlar'),
				value: getStatActualTotal(statistics?.groups_count),
				accent: 'violet',
				icon: <SquareLibrary {...ICON} />,
			},
			{
				id: 3,
				type: 'students',
				title: t("Jami O'quvchilar"),
				value: getStatActualTotal(statistics?.students_count),
				accent: 'emerald',
				icon: <GraduationCap {...ICON} />,
			},
			{
				id: 4,
				type: 'leads',
				title: t('Jami Lidlar'),
				value: getStatActualTotal(statistics?.leads_count),
				accent: 'amber',
				icon: <UsersRound {...ICON} />,
			},
		];

		return baseStats.filter(
			(stat) => stat.type !== 'branches' || userData?.isBusinessOwner,
		);
	}, [statistics, t, userData?.isBusinessOwner]);

	const onClickStatMap = useMemo(
		() => ({
			branches: () => navigate('/settings?current=branches'),
			groups: () => navigate('/groups'),
			students: () => navigate('/students'),
			leads: () => navigate('/leads'),
		}),
		[navigate],
	);

	if (isLoading) return <OverviewCardsLoadingState />;

	const colsClass =
		stats.length === 4
			? 'lg:grid-cols-4'
			: stats.length === 3
				? 'lg:grid-cols-3'
				: 'lg:grid-cols-2';

	return (
		<div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${colsClass}`}>
			{stats.map((stat) => (
				<SummaryStatCard
					onClickStat={() => onClickStatMap[stat.type]()}
					stat={stat}
					accent={stat.accent}
					key={stat.id}
				/>
			))}
		</div>
	);
}
