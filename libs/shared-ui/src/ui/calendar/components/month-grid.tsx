import {
	eachMonthOfInterval,
	endOfYear,
	format,
	isAfter,
	isBefore,
	startOfYear,
} from 'date-fns';
import { useEffect, useRef } from 'react';
import { Button } from '../../button';
import { ScrollArea } from '../../scroll-area';

import { useLocale } from '@esm-front/shared/hooks';
import { cn } from '../../../lib/utils';
import { CollapsibleYear } from './collapsible-year';

export function MonthGrid({
	className,
	children,
	isYearView,
	startDate,
	endDate,
	years,
	currentYear,
	currentMonth,
	onMonthSelect,
}: {
	className?: string;
	children: React.ReactNode;
	isYearView: boolean;
	setIsYearView: React.Dispatch<React.SetStateAction<boolean>>;
	startDate: Date;
	endDate: Date;
	years: Date[];
	currentYear: number;
	currentMonth: number;
	onMonthSelect: (date: Date) => void;
}) {
	const currentYearRef = useRef<HTMLDivElement>(null);
	const currentMonthButtonRef = useRef<HTMLButtonElement>(null);
	const scrollAreaRef = useRef<HTMLDivElement>(null);

	const { currentLocale } = useLocale();

	useEffect(() => {
		if (isYearView && currentYearRef.current && scrollAreaRef.current) {
			const viewport = scrollAreaRef.current.querySelector(
				'[data-radix-scroll-area-viewport]',
			) as HTMLElement;
			if (viewport) {
				const yearTop = currentYearRef.current.offsetTop;
				viewport.scrollTop = yearTop;
			}
			setTimeout(() => {
				currentMonthButtonRef.current?.focus();
			}, 100);
		}
	}, [isYearView]);

	return (
		<div className="relative w-full mb-2">
			<table className={cn('w-full', className)}>{children}</table>
			{isYearView && (
				<div className="absolute inset-0 z-20 -mb-2 bg-background border rounded-md">
					<ScrollArea ref={scrollAreaRef} className="h-full">
						{years.map((year) => {
							const months = eachMonthOfInterval({
								start: startOfYear(year),
								end: endOfYear(year),
							});
							const isCurrentYear = year.getFullYear() === currentYear;

							return (
								<div
									key={year.getFullYear()}
									ref={isCurrentYear ? currentYearRef : undefined}
								>
									<CollapsibleYear
										title={year.getFullYear().toString()}
										open={isCurrentYear}
									>
										<div className="grid grid-cols-3 gap-2">
											{months.map((month) => {
												const isDisabled =
													isBefore(month, startDate) || isAfter(month, endDate);
												const isCurrentMonth =
													month.getMonth() === currentMonth &&
													year.getFullYear() === currentYear;

												return (
													<Button
														key={month.getTime()}
														ref={isCurrentMonth ? currentMonthButtonRef : undefined}
														variant={isCurrentMonth ? 'default' : 'outline'}
														size="md"
														className="h-7"
														disabled={isDisabled}
														onClick={() => onMonthSelect(month)}
													>
														{format(month, 'MMM', { locale: currentLocale })}
													</Button>
												);
											})}
										</div>
									</CollapsibleYear>
								</div>
							);
						})}
					</ScrollArea>
				</div>
			)}
		</div>
	);
}
