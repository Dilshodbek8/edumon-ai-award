import { useLocale } from '@esm-front/shared/hooks';
import { eachYearOfInterval, endOfYear, startOfYear } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { forwardRef, useEffect, useState } from 'react';
import type {
	CaptionLabelProps,
	DateRange,
	DayPickerProps,
	MonthGridProps,
	OnSelectHandler,
	SelectMultipleEventHandler,
	SelectRangeEventHandler,
	SelectSingleEventHandler,
} from 'react-day-picker';
import { DayPicker } from 'react-day-picker';
import { cn } from '../../lib/utils';
import { buttonVariants } from '../button';
import { CaptionLabel } from './components/caption-label';
import { MonthGrid } from './components/month-grid';

export type DayPickerWithButtonProps = React.ComponentProps<
	typeof DayPicker
> & {};

export type CalendarBaseProps = DayPickerWithButtonProps & {
	/** Start date range for calendar */
	startDate?: Date;
	/** End date range for calendar */
	endDate?: Date;
	/** Whether to show year view */
	showYearView?: boolean;
	/** Custom components */
	components?: {
		CaptionLabel?: React.ComponentType<CaptionLabelProps>;
		MonthGrid?: React.ComponentType<MonthGridProps>;
	} & DayPickerProps['components'];
};
type CalendarProps = CalendarBaseProps &
	(
		| {
				mode?: 'single';
				selected?: Date;
				onSelect?: SelectSingleEventHandler;
				required?: boolean;
		  }
		| {
				mode: 'range';
				selected?: DateRange;
				onSelect?: SelectRangeEventHandler;
				required?: boolean;
		  }
		| {
				mode: 'multiple';
				selected?: Date[];
				onSelect?: SelectMultipleEventHandler;
				required?: boolean;
		  }
	) &
	Omit<DayPickerProps, 'mode' | 'selected' | 'onSelect' | 'required'>;

const Calendar = forwardRef<HTMLDivElement, CalendarProps>(
	(
		{
			className,
			classNames,
			showOutsideDays = true,
			components: userComponents,
			selected,
			startDate = new Date(1980, 6),
			endDate = new Date(2030, 6),
			mode = 'single',
			required = false,
			showYearView = false,
			numberOfMonths = 1,

			...props
		},
		ref,
	) => {
		const today = new Date();

		const getInitialMonth = () => {
			if (!selected) return today;

			switch (mode) {
				case 'single':
					return selected as Date;
				case 'range':
					return (selected as DateRange).from || today;
				case 'multiple':
					return (selected as Date[])[0] || today;
				default:
					return today;
			}
		};

		// Update month when selected prop changes
		useEffect(() => {
			setMonth(getInitialMonth());
		}, [selected, mode]);

		const [month, setMonth] = useState(getInitialMonth());
		const [isYearView, setIsYearView] = useState(showYearView);
		const { currentLocale } = useLocale();

		const years = eachYearOfInterval({
			start: startOfYear(startDate),
			end: endOfYear(endDate),
		});

		// Default class names
		const defaultClassNames = {
			months: 'relative flex flex-col sm:flex-row gap-4',
			month: 'w-full',
			month_caption:
				'relative mx-10 mb-1 flex h-10 items-center justify-center z-20',
			caption_label: 'text-sm font-medium',
			nav: 'absolute top-0 flex w-full justify-between z-10',
			button_previous: cn(
				buttonVariants({ variant: 'ghost' }),
				'size-9 text-muted-foreground/80 hover:text-foreground p-0',
			),
			button_next: cn(
				buttonVariants({ variant: 'ghost' }),
				'size-9 text-muted-foreground/80 hover:text-foreground p-0',
			),
			weekday: 'size-9 p-0 text-xs font-medium text-muted-foreground/80',
			day_button:
				'relative flex size-9 items-center justify-center whitespace-nowrap rounded-lg p-0 text-foreground outline-offset-2 group-[[data-selected]:not(.range-middle)]:[transition-property:color,background-color,border-radius,box-shadow] group-[[data-selected]:not(.range-middle)]:duration-150 focus:outline-none group-data-[disabled]:pointer-events-none focus-visible:z-10 hover:bg-accent group-data-[selected]:bg-primary hover:text-foreground group-data-[selected]:text-primary-foreground group-data-[disabled]:text-foreground/30 group-data-[disabled]:line-through group-data-[outside]:text-foreground/30 group-data-[outside]:group-data-[selected]:text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring/70 group-[.range-start:not(.range-end)]:rounded-e-none group-[.range-end:not(.range-start)]:rounded-s-none group-[.range-middle]:rounded-none group-data-[selected]:group-[.range-middle]:bg-accent group-data-[selected]:group-[.range-middle]:text-foreground',
			day: 'group size-9 px-0 text-sm',
			range_start: 'range-start',
			range_end: 'range-end',
			range_middle: 'range-middle',
			today:
				'*:after:pointer-events-none *:after:absolute *:after:bottom-1 *:after:start-1/2 *:after:z-10 *:after:size-[3px] *:after:-translate-x-1/2 *:after:rounded-full *:after:bg-primary [&[data-selected]:not(.range-middle)>*]:after:bg-background [&[data-disabled]>*]:after:bg-foreground/30 *:after:transition-colors',
			outside:
				'text-muted-foreground data-selected:bg-accent/50 data-selected:text-muted-foreground',
			hidden: 'invisible',
			week_number: 'size-9 p-0 text-xs font-medium text-muted-foreground/80',
		};

		// Default components
		const defaultComponents = {
			Chevron: (props: any) => {
				if (props.orientation === 'left') {
					return <ChevronLeft size={16} {...props} aria-hidden="true" />;
				}
				return <ChevronRight size={16} {...props} aria-hidden="true" />;
			},
			CaptionLabel: (props: CaptionLabelProps) => (
				<CaptionLabel
					isYearView={isYearView}
					setIsYearView={setIsYearView}
					{...props}
				/>
			),
			MonthGrid: (props: MonthGridProps) => {
				return (
					<MonthGrid
						className={props.className}
						isYearView={isYearView}
						setIsYearView={setIsYearView}
						startDate={startDate}
						endDate={endDate}
						years={years}
						currentYear={month.getFullYear()}
						currentMonth={month.getMonth()}
						onMonthSelect={(selectedMonth: Date) => {
							setMonth(selectedMonth);
							setIsYearView(false);
						}}
					>
						{props.children}
					</MonthGrid>
				);
			},
			...userComponents,
		};

		const isDateRangeHandler = (
			handler:
				| OnSelectHandler<Date | undefined>
				| OnSelectHandler<DateRange | undefined>
				| OnSelectHandler<Date[] | undefined>
				| undefined,
		): handler is OnSelectHandler<DateRange | undefined> => {
			return typeof handler === 'function';
		};

		return (
			<DayPicker
				ref={ref}
				mode={mode}
				selected={selected as DateRange}
				// @ts-expect-error
				onSelect={isDateRangeHandler(props.onSelect) ? props.onSelect : undefined}
				month={month}
				onMonthChange={setMonth}
				defaultMonth={today}
				locale={currentLocale}
				fromMonth={startDate}
				toMonth={endDate}
				numberOfMonths={numberOfMonths}
				showOutsideDays={showOutsideDays}
				className={cn('w-fit', className)}
				classNames={{ ...defaultClassNames, ...classNames }}
				components={defaultComponents}
				required={required}
				{...props}
			/>
		);
	},
);

Calendar.displayName = 'Calendar';

export { Calendar };
