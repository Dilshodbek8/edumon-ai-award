import type { FC } from 'react';
import { cn } from '../../lib/utils';
import {
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '../form';
import { PasswordInput } from '../password-input';

interface Props extends React.InputHTMLAttributes<HTMLInputElement> {
	name?: string;
	isRequired?: boolean;
	label?: string;
	description?: string | JSX.Element;
	iconClassName?: string;
	containerClassName?: string;
	className?: string;
	placeholder?: string;
}

export const FormPasswordField: FC<Props> = ({
	name = 'password',
	description,
	label,
	isRequired = false,
	className,
	iconClassName,
	containerClassName,
	...props
}) => {
	return (
		<FormField
			name={name}
			render={({ fieldState, field }) => (
				<FormItem className={cn('w-full', containerClassName)}>
					{label && (
						<FormLabel htmlFor={name}>
							{label}
							{isRequired && <span className="text-red-500">*</span>}
						</FormLabel>
					)}
					<FormControl>
						<PasswordInput
							id={name}
							isRequired={isRequired}
							className={cn(className, fieldState.error && 'border-destructive')}
							placeholder={props.placeholder}
							value={field.value}
							onChange={(e) => field.onChange(e.target.value)}
							ref={field.ref}
						/>
					</FormControl>
					<FormMessage />
					{description && <FormDescription>{description}</FormDescription>}
				</FormItem>
			)}
		/>
	);
};
