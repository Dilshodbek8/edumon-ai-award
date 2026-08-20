import type { FC } from 'react';
import type { Matcher } from 'react-day-picker';
import type { Control } from 'react-hook-form';
import { cn } from '../../lib/utils';
import { DatePicker } from '../date-picker/date-picker';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '../form';
import type { Alignment, Side } from '../popover';

type FormDateComponentProps = {
	name: string;
	label?: string;
	className?: string;
	inputClassName?: string;
	control?: Control<any>;
	onValueChange?: (value: Date | null) => void;
	containerClassName?: string;
	isRequired?: boolean;
	placeholderText?: string;
	disabled?: boolean;
	side?: Side;
	align?: Alignment;
	calendarDisabled?: Matcher | Matcher[] | undefined;
};

export const FormDatePickerComponent: FC<FormDateComponentProps> = ({
	name,
	label,
	className,
	inputClassName,
	onValueChange,
	containerClassName,
	placeholderText,
	isRequired,
	disabled,
	calendarDisabled,
	side,
	align,
}) => {
	return (
		<FormField
			name={name}
			render={({ field, fieldState }) => {
				return (
					<FormItem className={cn('w-full space-y-1', containerClassName)}>
						{label && (
							<FormLabel isRequired={isRequired} htmlFor={name}>
								{label}
							</FormLabel>
						)}
						<FormControl>
							<DatePicker
								onSelect={(value) => {
									if (onValueChange) onValueChange(value ?? null);
									field.onChange(value ?? null);
								}}
								inputClassName={cn(
									'w-full',
									inputClassName,
									fieldState?.error && 'border-destructive border',
								)}
								popoverPlacement={side}
								align={align}
								disabled={disabled}
								className={className}
								placeholderText={placeholderText}
								inputId={name}
								selected={field.value}
								calendarDisabled={calendarDisabled}
							/>
						</FormControl>
						<FormMessage className="text-sm" />
					</FormItem>
				);
			}}
		/>
	);
};
