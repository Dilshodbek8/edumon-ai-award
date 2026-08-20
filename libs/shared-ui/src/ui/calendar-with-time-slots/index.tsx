import { useRequestForDemoControllerGetTimeSlots } from '@esm-front/shared';
import { useLocale } from '@esm-front/shared/hooks';
import type { ResGetTimeSlots } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import { format, isValid, parseISO } from 'date-fns';
import { CheckCheckIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ControllerRenderProps } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib';
import { Calendar } from '../calendar';
import { Card } from '../card';
import { FormControl, FormItem, FormLabel, FormMessage } from '../form';
import { Skeleton } from '../skeleton';

interface Props {
	field: ControllerRenderProps;
	type: string;
	label?: string;
	placeholder?: string;
	description?: string;
	initialDate?: Date;
}

export function CalendarWithTimeSlots(props: Props) {
	const { field } = props;
	const { t } = useTranslation();

	const { currentLocale } = useLocale();

	const [selectedDate, setSelectedDate] = useState<Date>(() => {
		const initialDate = field.value
			? new Date(field.value)
			: props.initialDate || new Date();
		return isValid(initialDate) ? initialDate : new Date();
	});

	// sync set initial messages
	useEffect(() => {
		if (props.initialDate && isValid(props.initialDate)) {
			setSelectedDate(props.initialDate);
		}
	}, [props.initialDate]);

	const formattedDate = formatDateLocal(selectedDate);

	const { data: timeSlots, isLoading } = useRequestForDemoControllerGetTimeSlots<
		Array<ResGetTimeSlots>
	>(
		{
			target_date: formattedDate,
		},
		{
			query: {
				queryKey: ['request-demo-time-slots', { target_date: formattedDate }],
				enabled: !!formattedDate,
			},
		},
	);

	// Handle date selection
	const handleDateSelect = (date: Date | undefined) => {
		if (date && isValid(date)) {
			setSelectedDate(date);
		}
	};

	return (
		<FormItem className="flex flex-col items-start">
			{props?.label && <FormLabel>{props.label}</FormLabel>}
			<Card className="flex flex-col sm:flex-row w-full rounded-xl border p-0 shadow-lg max-h-72 sm:max-h-full sm:overflow-y-hidden overflow-y-auto">
				<div className="border-r p-4">
					<FormControl>
						<Calendar
							mode="single"
							selected={selectedDate}
							onSelect={handleDateSelect}
							disabled={(date) => date < new Date()}
							className="w-full"
						/>
					</FormControl>
				</div>
				<div className="h-[calc(100vh-380px)] flex-1 w-full p-4 overflow-y-visible sm:overflow-y-auto">
					<div className="mb-2 text-muted-foreground text-sm">
						{isValid(selectedDate)
							? format(selectedDate, 'EEEE, MMMM d', { locale: currentLocale })
							: 'Invalid Date'}
					</div>
					<div className="space-y-2">
						{isLoading && (
							<div className="space-y-2">
								{Array.from({ length: 3 }).map((_, index) => (
									<Skeleton key={index} className="h-8 w-full rounded-lg" />
								))}
							</div>
						)}
						{timeSlots?.map((slot) => (
							<button
								key={slot?.id}
								type="button"
								className={cn(
									'w-full flex gap-2 justify-start rounded-lg text-left font-normal border px-3 py-2 text-sm',
									slot?.isBooked && 'opacity-50',
									field.value === slot.id
										? 'bg-primary text-primary-foreground'
										: 'bg-background text-foreground',
								)}
								onClick={() => {
									field.onChange(slot.id);
								}}
								disabled={slot?.isBooked}
							>
								{slot?.start_time && isValid(parseISO(slot.start_time))
									? format(parseISO(slot.start_time), 'HH:mm', {
											locale: currentLocale,
										})
									: 'Invalid Time'}

								{slot?.isBooked && (
									<span
										className={cn(
											'text-sm font-semibold flex gap-1 items-center',
											field.value === slot.id
												? 'text-primary-foreground'
												: 'text-foreground',
										)}
									>
										<CheckCheckIcon className="mr-2" size={12} />
										{t('Booked')}
									</span>
								)}
							</button>
						))}
					</div>
				</div>
			</Card>
			<FormMessage />
		</FormItem>
	);
}
