import {
	FormControl,
	FormField,
	FormItem,
	FormMessage,
	GroupTimePicker,
	cn,
} from '@esm-front/shared-ui';
import { Clock } from 'lucide-react';
import {
	type FieldArrayWithId,
	type UseFieldArrayUpdate,
	useFormContext,
} from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { generateGroupConstants } from '../../../constants';
import type { GroupFormSchemaType } from '../../../schema';
import DayTimeSynchronizer from '../dayTimeSynchronizer';

interface Props {
	index: number;
	field: FieldArrayWithId<GroupFormSchemaType, 'class_days', 'id'>;
	updateClassDays: UseFieldArrayUpdate<GroupFormSchemaType, 'class_days'>;
}

export function ClassDaysItem({ field, updateClassDays, index }: Props) {
	const { t } = useTranslation();
	const { daysOptions } = generateGroupConstants(t);
	const { control, watch } = useFormContext<GroupFormSchemaType>();

	const classDays = watch('class_days');
	const dayLabel = daysOptions.find((day) => day.value === field.day)?.label;
	const isMonday = field.day === 'MONDAY';

	return (
		<div>
			<div className="flex items-start justify-between">
				<h1 className="text-sm capitalize">{dayLabel}</h1>
			</div>
			<div className="flex h-10 w-full justify-between rounded-md border">
				<div className="flex w-full items-center gap-2 p-2 px-3">
					<Clock size={16} />
					<FormField
						control={control}
						name={`class_days.${index}.start_time`}
						render={({ field }) => (
							<FormItem>
								<FormControl>
									<GroupTimePicker
										key={`start-time-${index}`}
										date={field.value!}
										setDate={field.onChange}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
				<div
					className={cn('flex w-full items-center gap-2 border-l p-2 px-3', {
						'ml-8': isMonday,
					})}
				>
					<Clock size={16} />
					<FormField
						control={control}
						name={`class_days.${index}.end_time`}
						render={({ field }) => (
							<FormItem>
								<FormControl>
									<GroupTimePicker
										key={`end-time-${index}`}
										date={field.value!}
										setDate={field.onChange}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
				{isMonday && (
					<DayTimeSynchronizer classDays={classDays} update={updateClassDays} />
				)}
			</div>
		</div>
	);
}
