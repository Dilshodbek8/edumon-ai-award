import { cn } from '../../lib';
import {
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '../form';
import { NumberInput } from '../number-input';

interface Props {
	label?: string;
	containerClassName?: string;
	description?: string;
	name: string;
	isRequired?: boolean;
	placeholder?: string;
	className?: string;
	onChange?: (e: number | null) => void;
	suffix?: string;
	prefix?: string;
	thousandSeparator?: string;
	control?: any;
	disabled?: boolean;
	min?: number;
	max?: number;
	stepper?: number;
	defaultValue?: number;
	decimalScale?: number;
}

export function FormNumberInput({
	label,
	description,
	name,
	placeholder,
	isRequired,
	className,
	containerClassName,
	suffix,
	prefix,
	thousandSeparator,
	onChange,
	disabled,
	stepper,
	min,
	max,
	defaultValue,
	decimalScale,
}: Props) {
	return (
		<FormField
			name={name}
			render={({ field, fieldState }) => {
				return (
					<FormItem className={cn(containerClassName, 'relative w-full')}>
						{label && (
							<FormLabel
								htmlFor={name}
								className="font-medium text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
							>
								{label}
								{isRequired && <span className="text-red-500">*</span>}
							</FormLabel>
						)}
						<FormControl>
							<NumberInput
								className={cn(
									fieldState?.error && 'border-destructive text-red-500',
									className,
								)}
								decimalScale={decimalScale}
								ref={field.ref}
								prefix={prefix}
								disabled={disabled}
								defaultValue={defaultValue ? defaultValue : field.value}
								suffix={suffix}
								stepper={stepper}
								min={min}
								max={max}
								value={field.value}
								onValueChange={(value) => {
									// react-hook-form restores the field's defaultValue when
									// handed `undefined`, so a cleared input snapped back to the
									// previous value on edit forms. Persist an explicit null.
									const next = value ?? null;
									if (onChange) onChange(next);
									else field.onChange(next);
								}}
								id={name}
								thousandSeparator={thousandSeparator}
								placeholder={placeholder}
							/>
						</FormControl>
						{description && <FormDescription>{description}</FormDescription>}
						<FormMessage />
					</FormItem>
				);
			}}
		/>
	);
}
