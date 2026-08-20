import {
	FormControl,
	FormDescription,
	FormItem,
	FormLabel,
	FormMessage,
	Input,
} from '@esm-front/shared-ui';
import type { ControllerRenderProps } from 'react-hook-form';
import type { FormFieldType } from '../../types/forms';

type TextFieldProps = {
	field: ControllerRenderProps;
	type: FormFieldType;
	label?: string;
	placeholder?: string;
	description?: string;
};

export const TextField = ({
	field,
	type,
	label,
	placeholder = '',
	description = '',
}: TextFieldProps) => (
	<FormItem className="flex flex-col items-start space-y-2">
		{label && <FormLabel>{label}</FormLabel>}
		<FormControl>
			<Input
				type={type}
				autoComplete={field.name}
				placeholder={placeholder}
				{...field}
			/>
		</FormControl>
		{description && <FormDescription>{description}</FormDescription>}
		<FormMessage />
	</FormItem>
);
