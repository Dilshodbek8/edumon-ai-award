import { parseAsString, useQueryState } from 'nuqs';
import { FilterToggleButton, SearchInputComponent } from '@esm-front/shared-ui';
import { type FC, useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RequestFilter } from './requets-filter';

interface RequestsHeaderProps {
	total: number;
}
export const RequestsHeader: FC<RequestsHeaderProps> = ({ total }) => {
	const { t } = useTranslation();
	const [filterType] = useQueryState('filter_type', parseAsString);
	const [productId] = useQueryState('product_id', parseAsString);
	const [fromDate] = useQueryState('from_date', parseAsString);
	const [toDate] = useQueryState('to_date', parseAsString);

	// Date range counts as one filter regardless of whether one or both
	// endpoints are set via URL params.
	const activeFilterCount = useMemo(
		() => [filterType, productId, fromDate || toDate].filter(Boolean).length,
		[filterType, productId, fromDate, toDate],
	);

	const [isFilterOpen, setIsFilterOpen] = useState(false);

	useEffect(() => {
		if (activeFilterCount > 0) setIsFilterOpen(true);
	}, [activeFilterCount]);

	const toggleFilter = useCallback(() => setIsFilterOpen((prev) => !prev), []);

	return (
		<>
			<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
				<div className="responsive-mobile:mb-2 flex items-center gap-x-2 flex-wrap">
					<h1 className="font-medium md:text-xl text-lg">
						{t("So'rovlar ro'yhati")}
					</h1>
					<span
						className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary lg:text-sm text-xs"
						aria-live="polite"
					>
						{total ? `${total} ${t("so'rovlar")}` : `${t('Mavjud emas')}`}
					</span>
				</div>
				<div className="responsive-mobile:mt-2 flex items-center gap-x-2">
					<FilterToggleButton
						activeCount={activeFilterCount}
						onClick={toggleFilter}
					/>
					<SearchInputComponent
						className="text-base sm:w-full md:w-72"
						placeholder={t("So'rovlarni izlash...")}
					/>
				</div>
			</header>
			{isFilterOpen && <RequestFilter open={isFilterOpen} />}
		</>
	);
};
