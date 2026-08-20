import { Card } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { funnelChartStages } from './funnel-chart-options';

export const FunnelAnalysisChartTooltip = ({
	part,
}: {
	part: {
		data: {
			id: string;
			label: string;
			value: number;
			conversion_rate: number;
			drop_off: number;
			drop_off_rate: number;
			color?: string;
		};
	};
}) => {
	const { t } = useTranslation();
	const stages = funnelChartStages(t);
	const stageMeta = stages.find((s) => s.id === part?.data?.id);

	return (
		<Card className="p-4 shadow-xl border-0 bg-white/95 backdrop-blur-sm lg:min-w-80 min-w-40 dark:bg-gray-800/80 dark:border-gray-600">
			<div className="space-y-3">
				<div className="flex items-center gap-2 pb-2">
					<span
						className="hidden xs:inline-block w-3 h-3 rounded-full flex-shrink-0"
						style={{ backgroundColor: stageMeta?.color }}
					/>
					<span className="font-bold text-sm dark:text-gray-50 text-gray-900">
						{stageMeta?.label || part?.data?.label}
					</span>
				</div>

				<div className="grid xl:grid-cols-2 grid-cols-1 md:grid-cols-3 gap-4 text-sm">
					<div className="flex flex-col">
						<span className="text-gray-500 text-xs tracking-wide dark:text-gray-400">
							{t('Jami')}
						</span>
						<span className="font-semibold text-blue-600 lg:text-lg text-base dark:text-blue-50">
							{part?.data?.value?.toLocaleString()}
						</span>
					</div>

					<div className="flex flex-col">
						<span className="text-gray-500 text-xs tracking-wide dark:text-gray-400">
							{t('Konversiya')}
						</span>
						<span className="font-semibold text-green-600 lg:text-lg text-base dark:text-green-400">
							{part?.data?.conversion_rate}%
						</span>
					</div>
				</div>

				{part?.data?.drop_off > 0 && (
					<div className="mt-2 p-3 bg-red-50 dark:bg-red-600/40 rounded-lg border border-red-100 dark:border-red-500">
						<div className="flex items-start justify-between gap-2">
							<span className="text-red-700 font-medium text-sm dark:text-red-50">
								{t('Drop-off')}
							</span>
							<div className="text-right">
								<div className="font-bold text-red-600 dark:text-red-50">
									{part?.data?.drop_off?.toLocaleString()}
								</div>
								<div className="text-xs text-red-500 dark:text-red-200">
									({part?.data?.drop_off_rate}%)
								</div>
							</div>
						</div>
					</div>
				)}
			</div>
		</Card>
	);
};
