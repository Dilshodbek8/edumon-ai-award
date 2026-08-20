import {
	cn,
	Table,
	TableBody,
	TableCaption,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@esm-front/shared-ui';
import type { FinnaceFunnelStage } from '@esm-front/shared/types';
import { MinusIcon, TrendingDown, TrendingUp, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { funnelChartStages } from './funnel-chart-options';

export default function FunnelStageTable({
	data,
}: {
	data: FinnaceFunnelStage[];
}) {
	const { t } = useTranslation();

	// Floor at 1 so an all-zero (or empty) funnel doesn't divide by 0 -> NaN width.
	const maxCount = Math.max(1, ...data.map((stage) => stage.count));

	const calculateConversionRate = (data: FinnaceFunnelStage[]) => {
		if (!data?.length || data.length < 2) return '0%';

		const initialCount = data[0]?.count || 0;
		const finalCount = data[data.length - 1]?.count || 0;

		if (initialCount === 0) return '0%';

		return `${((finalCount / initialCount) * 100).toFixed(1)}%`;
	};

	const stages = funnelChartStages(t);

	return (
		<div className="rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden">
			<div className="overflow-x-auto">
				<Table className="min-w-[800px]">
					<TableHeader>
						<TableRow className="hover:bg-muted/50 border-b border-border/50 sticky top-0 bg-card z-10">
							<TableHead className="font-semibold text-muted-foreground py-4 px-6 align-top w-300">
								{t('Etap')}
							</TableHead>
							<TableHead className="text-right font-semibold text-muted-foreground py-4 px-6 align-top w-[150px]">
								<div className="flex items-center justify-end gap-1">
									<Users className="h-4 w-4" />
									{t('Jami')}
								</div>
							</TableHead>
							<TableHead className="text-right font-semibold text-muted-foreground py-4 px-6 align-top w-[170px]">
								<div className="flex items-center justify-end gap-1">
									<TrendingUp className="h-4 w-4" />
									{t('Konversiya')}
								</div>
							</TableHead>
							<TableHead className="text-right font-semibold text-muted-foreground py-4 px-6 align-top w-[150px]">
								<div className="flex items-center justify-end gap-1">
									<TrendingDown className="h-4 w-4" />
									{t('Ketganlar')}
								</div>
							</TableHead>
							<TableHead className="text-right font-semibold text-muted-foreground py-4 px-6 align-top w-[170px]">
								{t('Ketish darajasi')}
							</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{data.map((stage, index) => {
							const countPercentage = (stage.count / maxCount) * 100;
							const hasDropOff = stage.drop_off > 0;
							const stageMeta = stages.find((s) => s.id === stage.stage);

							return (
								<TableRow
									key={index}
									className="hover:bg-muted/30 transition-colors duration-200 group border-b border-border/30 last:border-b-0"
								>
									<TableCell className="font-medium py-4 px-6 align-top">
										<div className="flex items-center gap-3">
											<div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
												{index + 1}
											</div>
											<div>
												<div className="font-medium text-foreground">
													{stageMeta?.label}
												</div>
												<div className="mt-1 w-48 h-1.5 bg-muted rounded-full overflow-hidden">
													<div
														className={cn(
															`h-full bg-gradient-to-r from-${stageMeta?.color} to-${stageMeta?.color}/70 transition-all duration-500 group-hover:from-${stageMeta?.color}/80 group-hover:to-${stageMeta?.color}`,
														)}
														style={{ width: `${countPercentage}%` }}
													/>
												</div>
											</div>
										</div>
									</TableCell>

									<TableCell className="text-right py-4 px-6 align-top">
										<div className="font-bold text-lg text-foreground">
											{stage.count.toLocaleString()}
										</div>
									</TableCell>

									<TableCell className="text-right py-4 px-6 align-top">
										<div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400 font-medium text-sm">
											<TrendingUp className="h-3 w-3" />
											{stage.conversion_rate}%
										</div>
									</TableCell>

									<TableCell className="text-right py-4 px-6 align-top">
										{hasDropOff ? (
											<div className="font-semibold text-destructive">
												{stage.drop_off.toLocaleString()}
											</div>
										) : (
											<MinusIcon className="inline-block" />
										)}
									</TableCell>

									<TableCell className="text-right py-4 px-6 align-top">
										{stage.drop_off_rate > 0 ? (
											<div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400 font-medium text-sm">
												<TrendingDown className="h-3 w-3" />
												{stage.drop_off_rate}%
											</div>
										) : (
											<MinusIcon className="inline-block" />
										)}
									</TableCell>
								</TableRow>
							);
						})}
					</TableBody>
					<TableCaption className="bg-muted/20 px-6 py-3 border-t border-border/50 sticky left-0">
						<div className="flex items-center justify-between text-sm text-muted-foreground">
							<span>
								{t('Bosqichlar soni')}: <b>{data.length}</b>
							</span>
							<span>
								{t('Umumiy konversiya darajasi')}:{' '}
								<b>{calculateConversionRate(data)}</b>
							</span>
						</div>
					</TableCaption>
				</Table>
			</div>
		</div>
	);
}
