import { formatDateLocal } from '@esm-front/shared/utils';
import { Calendar as CalendarIcon } from 'lucide-react';
import type { DateRange, Matcher } from 'react-day-picker';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import { buttonVariants } from '../button';
import { Calendar } from '../calendar';
import {
	type Alignment,
	Popover,
	PopoverContent,
	PopoverTrigger,
	type Side,
} from '../popover';

interface IProps {
	className?: string;
	disabled?: boolean;
	placeholderText?: string;
	popoverPlacement?: Side;
	containerClassName?: string;
	onChange?: (values: DateRange) => void;
	align?: Alignment;
	removeRangeOnQuery?: boolean;
	range?: DateRange;
	calendarDisabled?: Matcher | Matcher[] | undefined;
}

export function FlexibleDateRangePicker({
	className,
	onChange,
	disabled = false,
	containerClassName,
	popoverPlacement,
	placeholderText,
	align = 'end',
	range = {
		from: undefined,
		to: undefined,
	},
	calendarDisabled,
}: IProps) {
	const { t } = useTranslation();

	const handleSelect = (range: DateRange) => {
		onChange?.(range);
	};

	return (
		<div className={cn('grid gap-2 w-full h-max', className)}>
			<Popover modal>
				<PopoverTrigger
					disabled={disabled}
					className="w-full h-max shadow-sm"
					type="button"
				>
					<div
						id="selected"
						className={cn(
							buttonVariants({ variant: 'outline' }),
							'w-full shadow-sm max-w-full responsive-mobile:w-full items-center justify-between text-left font-normal h-10',
							!range && 'text-muted-foreground',
							containerClassName,
						)}
					>
						<div className="flex items-center gap-2">
							<CalendarIcon className="h-4 w-4 text-muted-foreground" />
							{range?.from && range?.to ? (
								`${formatDateLocal(range.from)} - ${formatDateLocal(range.to)}`
							) : range?.from ? (
								formatDateLocal(range.from)
							) : (
								<span>{placeholderText || t("Sana oralig'ini tanlang")}</span>
							)}
						</div>
					</div>
				</PopoverTrigger>
				<PopoverContent
					side={popoverPlacement}
					className="w-full lg:max-w-xs max-w-full p-4 bg-background h-max"
					align={align}
				>
					<Calendar
						mode="range"
						selected={range}
						numberOfMonths={1}
						weekStartsOn={1}
						onSelect={(selected) => {
							handleSelect({
								from: selected?.from,
								to: selected?.to,
							});
						}}
						disabled={calendarDisabled}
						defaultMonth={range.from ?? new Date()} // Safe default date
					/>
				</PopoverContent>
			</Popover>
		</div>
	);
}
