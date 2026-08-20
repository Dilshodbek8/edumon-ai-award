import { format } from 'date-fns';

import { CalendarIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import { Button } from '../button';
import { Calendar, type CalendarBaseProps } from '../calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../popover';
import { ScrollArea, ScrollBar } from '../scroll-area';

interface Props {
	readonly date: Date | undefined;
	readonly setDate: (date: Date | undefined) => void;
	readonly placeholderText?: string;
	readonly calendarDisabled?: ((date: Date) => boolean) | undefined;
	readonly containerClassName?: string;
}

export const hours = Array.from({ length: 24 }, (_, i) => i);

export function DateTimePicker24h({
	date,
	setDate,
	placeholderText,
	calendarDisabled,
	containerClassName,
}: Props) {
	const { t } = useTranslation();
	const handleDateSelect = (selectedDate: Date | undefined) => {
		if (selectedDate) {
			setDate(selectedDate);
		}
	};

	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button
					type="button"
					variant={'outline'}
					className={cn(
						'w-full pl-3 text-left font-normal',
						!date && 'text-muted-foreground',
					)}
				>
					{date ? (
						format(date, 'dd.MM.yyyy HH:mm')
					) : (
						<span>{placeholderText || t('Sanani belgilang')}</span>
					)}
					<CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
				</Button>
			</PopoverTrigger>
			<PopoverContent className={cn('w-auto p-0', containerClassName)}>
				<DateTimePicker24Calendar
					calendarDisabled={calendarDisabled}
					date={date}
					handleDateSelect={handleDateSelect}
				/>
			</PopoverContent>
		</Popover>
	);
}

type DateTimePicker24CalendarProps = CalendarBaseProps & {
	readonly date: Date | undefined;
	readonly handleDateSelect: (date: Date | undefined) => void;
	readonly calendarDisabled?: (date: Date) => boolean;
	readonly containerClassName?: string;
};

export function DateTimePicker24Calendar({
	date,
	handleDateSelect,
	calendarDisabled,
	containerClassName,
}: DateTimePicker24CalendarProps) {
	const handleTimeChange = (type: 'hour' | 'minute', value: string) => {
		if (date) {
			const newDate = new Date(date);
			if (type === 'hour') {
				newDate.setHours(Number.parseInt(value));
			} else if (type === 'minute') {
				newDate.setMinutes(Number.parseInt(value));
			}
			handleDateSelect(newDate);
		}
	};

	return (
		<div className={cn('sm:flex', containerClassName)}>
			<Calendar
				mode="single"
				selected={date}
				onSelect={handleDateSelect}
				initialFocus
				disabled={calendarDisabled}
			/>
			<div className="flex flex-col sm:flex-row sm:h-300 divide-y sm:divide-y-0 sm:divide-x">
				<ScrollArea className="w-64 sm:w-auto">
					<div className="flex sm:flex-col p-2">
						{Array.from({ length: 24 }, (_, i) => i)
							.reverse()
							.map((hour) => (
								<Button
									key={hour}
									type="button"
									size="icon"
									variant={date && date.getHours() === hour ? 'default' : 'ghost'}
									className="sm:w-full shrink-0 aspect-square"
									onClick={() => handleTimeChange('hour', hour.toString())}
								>
									{hour}
								</Button>
							))}
					</div>
					<ScrollBar orientation="horizontal" className="sm:hidden" />
				</ScrollArea>
				<ScrollArea className="w-64 sm:w-auto">
					<div className="flex sm:flex-col p-2">
						{Array.from({ length: 12 }, (_, i) => i * 5).map((minute) => (
							<Button
								key={minute}
								type="button"
								size="icon"
								variant={date && date.getMinutes() === minute ? 'default' : 'ghost'}
								className="sm:w-full shrink-0 aspect-square"
								onClick={() => handleTimeChange('minute', minute.toString())}
							>
								{minute.toString().padStart(2, '0')}
							</Button>
						))}
					</div>
					<ScrollBar orientation="horizontal" className="sm:hidden" />
				</ScrollArea>
			</div>
		</div>
	);
}
