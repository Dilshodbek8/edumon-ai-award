import type { TLanguage } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import { Button } from '@esm-front/shared-ui';
import { localeMap } from '@esm-front/shared/utils';
import { format } from 'date-fns';
import { enUS } from 'date-fns/locale';
import { ArrowRightIcon } from 'lucide-react';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import useGroupInfo from '../store/use-group-info';

export function TimelineNavigator() {
	const [fromDate, setFromDate] = useQueryState('fromDate', parseAsString);
	const [, setToDate] = useQueryState('toDate', parseAsString);
	const { userData } = useUserStore();
	const { groupInfo: groupResource } = useGroupInfo();
	const refLine = useRef<HTMLDivElement | null>(null);
	const refLineDate = useRef<HTMLButtonElement | null>(null);
	const { t, i18n } = useTranslation();

	const locale = localeMap[i18n.language as TLanguage] || enUS;

	const monthsYears = useMemo(() => {
		if (!groupResource) return [];
		const startedAt = new Date(groupResource.started_at);
		const now = new Date();

		const result: Array<{ year: number; month: string; isoDate: Date }> = [];
		const tempDate = new Date(startedAt.getFullYear(), startedAt.getMonth(), 1);
		const endDate = new Date(now.getFullYear(), now.getMonth(), 1);

		while (tempDate <= endDate) {
			result.push({
				year: tempDate.getFullYear(),
				month: format(tempDate, 'MMMM', { locale }),
				isoDate: new Date(tempDate),
			});
			tempDate.setMonth(tempDate.getMonth() + 1);
		}

		return result;
	}, [groupResource, locale]);

	useLayoutEffect(() => {
		if (refLineDate.current) {
			refLineDate.current.scrollIntoView({
				behavior: 'smooth',
				block: 'nearest',
				inline: 'center',
			});
		}
	}, [fromDate]);

	function handleMonthChange(isoDate: Date) {
		const firstOfMonth = new Date(
			Date.UTC(isoDate.getFullYear(), isoDate.getMonth(), 1),
		);
		const today = new Date();

		setFromDate(firstOfMonth.toISOString());
		setToDate(today.toISOString());
		toast.success(t("Sana o'zgartirildi"));
	}

	const getButtonClasses = (isActive: boolean) => {
		const baseClasses =
			'px-3 py-1 h-7 rounded-full flex justify-center items-center min-w-32 hover:bg-gray-100 dark:hover:bg-gray-700';
		return isActive
			? `${baseClasses} bg-emerald-100 dark:bg-emerald-800 hover:bg-emerald-200 dark:hover:bg-emerald-700`
			: `${baseClasses} bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700`;
	};

	if (!monthsYears.length) return null;

	return (
		<div className="flex w-full gap-2 py-3">
			<div
				className="flex max-h-32 pb-3 items-center gap-2 overflow-x-auto"
				ref={refLine}
			>
				{monthsYears.map(({ year, month, isoDate }) => {
					const formattedDate = format(isoDate, 'yyyy-MM-01');
					const isActive =
						formattedDate ===
						format(new Date(fromDate || userData?.today || ''), 'yyyy-MM-01');

					return (
						<Button
							variant="outline"
							size="md"
							type="button"
							key={`${month}-${year}`}
							ref={isActive ? refLineDate : null}
							className={getButtonClasses(isActive)}
							onClick={() => handleMonthChange(isoDate)}
						>
							{month.slice(0, 3)} {year}
						</Button>
					);
				})}
			</div>

			{monthsYears.length > 5 && (
				<Button
					size="icon"
					type="button"
					onClick={() => {
						if (refLine.current) {
							refLine.current.scrollLeft += 100;
						}
					}}
					disabled={refLine.current?.scrollWidth === 0}
					variant="outline"
					className="h-max rounded-full capitalize"
				>
					<ArrowRightIcon className="h-4 w-4" />
				</Button>
			)}
		</div>
	);
}
