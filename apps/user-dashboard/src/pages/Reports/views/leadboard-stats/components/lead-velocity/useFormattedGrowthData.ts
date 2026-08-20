import type { LeadVelocityDto } from '@esm-front/shared';
import { useLocale } from '@esm-front/shared/hooks';
import { format } from 'date-fns';
import { useMemo } from 'react';

type DateGranularity = 'month' | 'year' | 'quarter' | 'day';

interface UseFormattedGrowthDataProps {
	data?: LeadVelocityDto[];
	selectedPeriod: DateGranularity;
}

export function useFormattedGrowthData({
	data,
	selectedPeriod,
}: UseFormattedGrowthDataProps): Array<LeadVelocityDto> {
	const { currentLocale } = useLocale();
	return useMemo(
		() =>
			(data ?? [])
				.map((item) => {
					// The API returns `month` as a 0-based index (0 = Jan, 11 = Dec) —
					// identical to the JS Date constructor — so it is used as-is, NOT
					// `month - 1`. `quarter` is 1-4 and `day` is 1-31, populated per
					// granularity. The old `month - 1` shifted every month back by one
					// (June rendered as May) and wrapped January into the prior December,
					// while quarter/year points all collapsed onto January.
					const monthIndex =
						typeof item.month === 'number'
							? item.month
							: item.quarter
								? (item.quarter - 1) * 3
								: 0;
					const quarter = item.quarter ?? Math.floor(monthIndex / 3) + 1;
					const date =
						typeof item.year === 'number'
							? new Date(item.year, monthIndex, item.day ?? 1)
							: null;

					return {
						...item,
						// Compact, granularity-aware label for the chart x-axis.
						monthName:
							selectedPeriod === 'year'
								? (item.year?.toString() ?? '-')
								: selectedPeriod === 'quarter'
									? `Q${quarter}`
									: date
										? format(date, selectedPeriod === 'day' ? 'dd MMM' : 'MMM', {
												locale: currentLocale,
											})
										: '-',
						fullDate: date,
						// Full label for the table's "Davr" column.
						period_label:
							selectedPeriod === 'year'
								? (item.year?.toString() ?? '-')
								: selectedPeriod === 'quarter'
									? `Q${quarter} ${item.year ?? ''}`.trim()
									: date
										? format(
												date,
												selectedPeriod === 'day' ? 'MMM dd, yyyy' : 'MMM yyyy',
												{ locale: currentLocale },
											)
										: '-',
					};
				})
				.filter((item) => item.fullDate) // only keep valid dates
				.sort((a, b) => a.fullDate!.getTime() - b.fullDate!.getTime()),
		[data, selectedPeriod, currentLocale],
	);
}
