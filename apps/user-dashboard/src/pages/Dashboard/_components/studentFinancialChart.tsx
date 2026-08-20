import { memo, useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Cell, Pie, PieChart } from 'recharts';

export type FinancialStatusStat = {
	status: string;
	count: number;
};

type FinancialChartCardProps = {
	data: FinancialStatusStat[];
	isLoading: boolean;
};

const FinancialChartCard = memo(
	({ data, isLoading }: FinancialChartCardProps) => {
		const { t } = useTranslation();
		const navigate = useNavigate();
		const [activeIndex, setActiveIndex] = useState<number | null>(null);

		const mappedData = useMemo(() => {
			return data.map((item) => ({
				name: item.status === 'WITH_DEBT' ? t('Qarzdor') : t("Qarz yo'q"),
				value: item.count,
				color: item.status === 'WITH_DEBT' ? '#F43F5E' : '#10B981',
				navigatePath:
					item.status === 'WITH_DEBT'
						? '/students?financial_status=WITH_DEBT'
						: '/students?financial_status=NO_DEBT',
			}));
		}, [data, t]);

		const total = useMemo(
			() => mappedData.reduce((acc, item) => acc + item.value, 0),
			[mappedData],
		);

		const calculatePercentage = useCallback(() => {
			if (activeIndex === null || !mappedData[activeIndex]) return 0;
			const selectedValue = mappedData[activeIndex].value;
			return Math.round((selectedValue / total) * 100);
		}, [activeIndex, mappedData, total]);

		const percentage = calculatePercentage();

		const handleMouseEnter = useCallback(
			(index: number) => setActiveIndex(index),
			[],
		);
		const handleMouseLeave = useCallback(() => setActiveIndex(null), []);

		if (isLoading) {
			return (
				<div className="fin-card flex h-[420px] flex-col p-5">
					<div className="fin-skeleton h-3 w-20 rounded" />
					<div className="fin-skeleton mt-3 h-5 w-44 rounded" />
					<div className="mt-6 flex flex-1 flex-col items-center justify-center">
						<div className="fin-skeleton h-44 w-44 rounded-full" />
						<div className="mt-6 flex w-full flex-col gap-3">
							<div className="fin-skeleton h-4 w-3/4 rounded" />
							<div className="fin-skeleton h-4 w-2/3 rounded" />
						</div>
					</div>
				</div>
			);
		}

		return (
			<div className="fin-card flex h-full flex-col p-5">
				<div>
					<span className="fd-eyebrow">{t('Moliyaviy holat')}</span>
					<h3 className="fd-title mt-1 text-lg font-semibold">
						{t('Talabalar moliyasi')}
					</h3>
				</div>

				<div className="mt-4 flex flex-1 flex-col items-center justify-center gap-6 sm:flex-row sm:gap-8">
					<div className="relative">
						<PieChart width={210} height={210}>
							<Pie
								data={mappedData}
								cx={105}
								cy={105}
								innerRadius={70}
								outerRadius={95}
								paddingAngle={2}
								startAngle={90}
								endAngle={-270}
								dataKey="value"
								onMouseEnter={(_, index) => handleMouseEnter(index)}
								onMouseLeave={handleMouseLeave}
								activeIndex={activeIndex ?? undefined}
								stroke="transparent"
							>
								{mappedData.map((entry, index) => (
									<Cell
										key={index}
										fill={entry.color}
										style={{
											opacity: activeIndex === index || activeIndex === null ? 1 : 0.3,
											cursor: 'pointer',
											filter:
												activeIndex === index
													? `drop-shadow(0 0 12px ${entry.color}aa)`
													: undefined,
											transition: 'opacity 200ms ease, filter 200ms ease',
										}}
									/>
								))}
							</Pie>
						</PieChart>
						<div className="pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 flex flex-col items-center text-center">
							<span className="fd-eyebrow">{t('Jami')}</span>
							<span className="fin-num fd-title mt-1 text-2xl font-semibold">
								{total}
							</span>
							{activeIndex !== null && !Number.isNaN(percentage) && (
								<span
									className="fin-num mt-1 text-[11px] font-semibold"
									style={{ color: mappedData[activeIndex]?.color }}
								>
									{`${percentage}%`}
								</span>
							)}
						</div>
					</div>

					<div className="flex w-full flex-col gap-2 sm:w-auto sm:min-w-[180px]">
						{mappedData.map((item, index) => (
							<button
								type="button"
								key={index}
								className="fd-row group flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition"
								onMouseEnter={() => handleMouseEnter(index)}
								onMouseLeave={handleMouseLeave}
								onClick={() => navigate(item.navigatePath!)}
							>
								<div className="flex items-center gap-2.5">
									<span
										className="h-2.5 w-2.5 rounded-full"
										style={{
											backgroundColor: item.color,
											boxShadow: `0 0 10px ${item.color}80`,
										}}
									/>
									<span className="fd-text-soft group-hover:fd-text text-sm">
										{item.name}
									</span>
								</div>
								<span className="fin-num fd-title text-sm font-semibold">
									{item.value}
								</span>
							</button>
						))}
					</div>
				</div>
			</div>
		);
	},
);

FinancialChartCard.displayName = 'FinancialChartCard';

export default FinancialChartCard;
