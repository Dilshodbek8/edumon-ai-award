import {
	cn,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	GroupTimePicker,
	Label,
	ReactSelect,
} from '@esm-front/shared-ui';
import { GroupOfStudentEnum, WeekDaysEnum } from '@esm-front/shared/enum';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { Clock } from 'lucide-react';
import { Fragment, memo } from 'react';
import {
	type ControllerRenderProps,
	useFieldArray,
	useFormContext,
	useWatch,
} from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { generateGroupConstants } from '../../constants';
import type { GroupFormSchemaType } from '../../schema';
import DayTimeSynchronizer from './dayTimeSynchronizer';

export function RenderGroupClassDaysComponent() {
	const { t } = useTranslation();
	const { daysOptions } = generateGroupConstants(t);
	const { control } = useFormContext<GroupFormSchemaType>();

	const weekOrder = Object.keys(WeekDaysEnum);

	const {
		fields: classDaysFields,
		update,
		append,
		remove,
	} = useFieldArray({
		control,
		name: 'class_days',
	});

	const classDays = useWatch({
		control,
		name: 'class_days',
	});

	const handleChange =
		(field: ControllerRenderProps<GroupFormSchemaType, 'days'>) =>
		(e: string | string[] | number | number[] | undefined) => {
			if (!e || (Array.isArray(e) && e.length === 0)) {
				field.onChange([]);
				if (classDaysFields.length > 0) {
					for (let i = classDaysFields.length - 1; i >= 0; i--) {
						remove(i);
					}
				}
				return;
			}

			if (Array.isArray(e)) {
				const newDays: string[] = e.sort(
					(a, b) => weekOrder.indexOf(a as string) - weekOrder.indexOf(b as string),
				) as string[];
				field.onChange(newDays);

				const currentDays = field.value || [];
				const addedDays = newDays.filter(
					(day) => !currentDays.includes(day as string),
				);
				const removedDays = currentDays.filter((day) => !newDays.includes(day));

				addedDays.forEach((day) => {
					append({
						day: day as string,
						start_time: '00:00',
						end_time: '00:00',
					});
				});

				removedDays.forEach((day) => {
					const indexToRemove = classDaysFields.findIndex((f) => f.day === day);
					if (indexToRemove !== -1) {
						remove(indexToRemove);
					}
				});
			}
		};

	const status = useWatch({ name: 'status', control });

	return (
		<Fragment>
			<div className="flex items-end justify-between gap-5">
				<FormField
					control={control}
					name="days"
					render={({ field }) => (
						<FormItem className="w-full">
							<FormLabel
								htmlFor="group-days"
								isRequired={status === GroupOfStudentEnum.ACTIVE}
							>
								{t('Kunlar')}
							</FormLabel>
							<FormControl>
								<ReactSelect
									onChange={handleChange(field)}
									value={field.value}
									inputId="group-days"
									isMulti
									options={daysOptions}
									placeholder={t('Kunlarni tanlang')}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			</div>

			<div className="mt-2 flex flex-col gap-3">
				{classDaysFields?.map((field, index) => {
					const dayLabel = daysOptions.find((day) => day.value === field.day)?.label;
					const isMonday = field.day === WeekDaysEnum.MONDAY;
					return (
						<div key={field.id} className="w-full space-y-1">
							<div className="flex items-start justify-between">
								<Label
									htmlFor={`class_days.${index}.day`}
									className="text-sm capitalize"
								>
									{dayLabel}
								</Label>
							</div>
							<div className="flex h-10 w-full justify-between rounded-md border">
								<div className="flex w-full items-center gap-2 p-2 px-3">
									<Clock size={ACTIONS_ICON_SIZE} />
									<FormField
										control={control}
										name={`class_days.${index}.start_time`}
										render={({ field }) => (
											<FormItem>
												<FormControl>
													<GroupTimePicker
														id={`class_days.${index}.start_time`}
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
									<Clock size={ACTIONS_ICON_SIZE} />
									<FormField
										control={control}
										name={`class_days.${index}.end_time`}
										render={({ field }) => (
											<FormItem>
												<FormControl>
													<GroupTimePicker date={field.value!} setDate={field.onChange} />
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
								</div>
								{isMonday && (
									<DayTimeSynchronizer classDays={classDays} update={update} />
								)}
							</div>
						</div>
					);
				})}
			</div>
		</Fragment>
	);
}

export const RenderGroupClassDays = memo(RenderGroupClassDaysComponent);
