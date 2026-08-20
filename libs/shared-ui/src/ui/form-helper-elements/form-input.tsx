import type React from 'react';
import type { InputHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';
import {
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '../form';
import { Input } from '../input';

interface FormInputType extends InputHTMLAttributes<HTMLElement> {
	name: string;
	label?: string;
	isRequired?: boolean;
	placeholder?: string;
	control?: any;
	onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
	description?: string;
	containerClassName?: string;
	startIcon?: React.JSX.Element;
	endIcon?: React.JSX.Element;
}

export const FormInput: React.FC<FormInputType> = (props) => {
	const {
		name,
		label,
		isRequired,
		placeholder,
		className,
		containerClassName,
		startIcon,
		endIcon,
		description,
		type,
		...rest
	} = props;
	return (
		<FormField
			name={name}
			render={({ field, fieldState }) => {
				return (
					<FormItem className={cn(containerClassName, 'w-full')}>
						{label && (
							<FormLabel isRequired={isRequired} htmlFor={name}>
								{label}
							</FormLabel>
						)}
						<FormControl>
							<Input
								{...rest}
								{...field}
								ref={field.ref}
								type={type}
								startIcon={startIcon}
								endIcon={endIcon}
								id={name}
								placeholder={placeholder}
								className={cn(
									className,
									fieldState?.error && 'border-destructive text-red-500',
								)}
								onChange={(e) => {
									// Convert number input values to actual numbers
									if (type === 'number') {
										const value = e.target.value === '' ? '' : Number(e.target.value);
										field.onChange(value);
									} else {
										field.onChange(e);
									}
								}}
							/>
						</FormControl>
						<FormMessage />
						{description && <FormDescription>{description}</FormDescription>}
					</FormItem>
				);
			}}
		/>
	);
};
