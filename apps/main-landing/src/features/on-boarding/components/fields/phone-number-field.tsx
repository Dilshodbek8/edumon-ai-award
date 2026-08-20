import {
	FormControl,
	FormDescription,
	FormItem,
	FormLabel,
	FormMessage,
	PhoneInput,
} from '@esm-front/shared-ui';
import type { ControllerRenderProps } from 'react-hook-form';
import type { FormFieldType } from '../../types/forms';

type TextFieldProps = {
	field: ControllerRenderProps;
	type: FormFieldType;
	label?: string;
	description?: string;
};

export const PhoneInputField = ({
	field,
	label,
	description,
}: TextFieldProps) => (
	<FormItem className="w-full">
		{label && <FormLabel>{label}</FormLabel>}
		<FormControl>
			<PhoneInput {...field} />
		</FormControl>
		{description && <FormDescription>{description}</FormDescription>}
		<FormMessage />
	</FormItem>
);
