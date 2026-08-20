import { memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

const SeriesToggles = memo(
	({
		activeSeries,
		onToggleSeries,
	}: {
		activeSeries: {
			leads_created: boolean;
			leads_converted: boolean;
			leads_dropped: boolean;
		};
		onToggleSeries: (series: keyof typeof activeSeries) => void;
	}) => {
		const { t } = useTranslation();

		const seriesConfig = useMemo(
			() => [
				{
					key: 'leads_created' as const,
					label: t('Leads Created'),
					color: 'blue',
					bgColor: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
					dotColor: 'bg-blue-500',
				},
				{
					key: 'leads_converted' as const,
					label: t('Leads Converted'),
					color: 'green',
					bgColor:
						'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
					dotColor: 'bg-green-500',
				},
				{
					key: 'leads_dropped' as const,
					label: t('Leads Dropped'),
					color: 'red',
					bgColor: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
					dotColor: 'bg-red-500',
				},
			],
			[t],
		);

		return (
			<div className="flex flex-wrap gap-2 mb-4 w-full">
				{seriesConfig.map(({ key, label, bgColor, dotColor }) => (
					<div
						key={key}
						className={`flex items-center cursor-pointer px-2 py-1 rounded-full text-sm font-medium ${
							activeSeries[key] ? bgColor : 'bg-muted text-muted-foreground'
						}`}
						onClick={() => onToggleSeries(key)}
					>
						<div
							className={`w-2 h-2 rounded-full mr-1 ${
								activeSeries[key] ? dotColor : 'bg-muted-foreground'
							}`}
						/>
						<span>{label}</span>
					</div>
				))}
			</div>
		);
	},
);

SeriesToggles.displayName = 'SeriesToggles';

export default SeriesToggles;
