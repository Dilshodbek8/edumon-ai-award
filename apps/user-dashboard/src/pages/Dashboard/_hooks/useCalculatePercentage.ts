import { useCallback } from 'react';

export const useCalculatePercentage = (
	data: Array<{ value: number }>,
	activeIndex: number | null,
	totalSum: number,
) => {
	return useCallback(() => {
		if (
			!data ||
			activeIndex === null ||
			totalSum === 0 ||
			!data[activeIndex] ||
			!data[activeIndex].value
		) {
			return 0;
		}
		const input = +((data[activeIndex].value / totalSum) * 100).toFixed(1);
		return Number.isNaN(input) ? 0 : input;
	}, [data, activeIndex, totalSum]);
};
