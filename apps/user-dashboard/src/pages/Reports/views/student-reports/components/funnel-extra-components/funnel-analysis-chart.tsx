import { Badge } from '@esm-front/shared-ui';
import type { FinnaceFunnelStage } from '@esm-front/shared/types';
import { ResponsiveFunnel } from '@nivo/funnel';
import { useTranslation } from 'react-i18next';
import { FunnelAnalysisChartTooltip } from './funnel-analysis-chart-tooltip';
import { funnelChartStages } from './funnel-chart-options';

export default function FunnelAnalysisChart({
	data,
}: {
	data: FinnaceFunnelStage[];
}) {
	const { t } = useTranslation();
	const stages = funnelChartStages(t);

	const funnelData = data
		.map((stage) => {
			const stageMeta = stages.find((s) => s.id === stage.stage);

			return {
				id: stage.stage,
				value: stage.count,
				label: stageMeta?.label || stage.stage.replace(/_/g, ' '),
				formattedValue: `${stageMeta?.label || stage.stage.replace(/_/g, ' ')}: ${stage.count}`,
				conversion_rate: stage.conversion_rate,
				drop_off: stage.drop_off,
				drop_off_rate: stage.drop_off_rate,
				color: stageMeta?.color,
			};
		})
		.sort(
			(a, b) =>
				stages.findIndex((s) => s.id === a.id) -
				stages.findIndex((s) => s.id === b.id),
		);

	return (
		<div className="w-full">
			<div className="relative bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border border-gray-100 dark:from-gray-800 dark:to-gray-700 dark:border-gray-600">
				<div className="h-500 p-4">
					<ResponsiveFunnel
						data={funnelData}
						colors={funnelData.map((d) => d.color as string) || []}
						borderWidth={3}
						labelColor={{ from: 'color', modifiers: [['brighter', 5]] }}
						beforeSeparatorLength={10}
						afterSeparatorLength={10}
						currentPartSizeExtension={10}
						currentBorderWidth={2}
						tooltip={FunnelAnalysisChartTooltip}
						theme={{
							labels: {
								text: {
									fontSize: 15,
									fontWeight: 'bold',
									fontFamily: 'IBM Plex Mono, monospace',
								},
							},
							markers: {
								lineColor: 'hsl(var(--border))',
							},
						}}
						enableLabel={true}
						valueFormat={(value) => `${value.toLocaleString()}`}
						animate={true}
					/>
				</div>
				<div className="flex items-center gap-2 flex-wrap">
					{stages?.map((item) => {
						return (
							<Badge key={item.id} variant="outline">
								<span
									className="w-2 h-2 rounded-full dark:border-gray-50 border-gray-50"
									style={{ backgroundColor: item.color }}
								/>
								<span className="ml-2 xl:text-sm text-xs lg:font-medium font-normal">
									{item.label}
								</span>
							</Badge>
						);
					})}
				</div>
			</div>
		</div>
	);
}
