import React from 'react';
import { cn } from '../../lib/utils';
import { Checkbox } from '../checkbox';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '../form';

interface FormCheckboxType {
	name: string;
	label?: string;
	className?: string;
	defaultChecked?: boolean;
	control?: any;
	isRequired?: boolean;
	disabled?: boolean;
	containerClassName?: string;
}

const FormCheckbox = React.forwardRef<HTMLInputElement, FormCheckboxType>(
	(
		{ name, label, isRequired, className, containerClassName, disabled },
		_ref,
	) => {
		return (
			<FormField
				name={name}
				render={({ field }) => {
					return (
						<FormItem className={cn('w-full', containerClassName)}>
							<FormControl>
								<div className="flex items-center gap-2">
									<Checkbox
										id={name}
										className={className}
										checked={field.value}
										value={field.value}
										disabled={disabled}
										defaultChecked={field.value}
										onCheckedChange={field.onChange}
									/>
									<FormLabel className="text-sm " htmlFor={name}>
										{label}
										{isRequired && <span className="p-1 text-red-500 ">*</span>}
									</FormLabel>
								</div>
							</FormControl>
							<FormMessage />
						</FormItem>
					);
				}}
			/>
		);
	},
);

FormCheckbox.displayName = 'FormCheckbox';

export { FormCheckbox };
