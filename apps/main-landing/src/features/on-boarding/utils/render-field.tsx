import { CalendarWithTimeSlots } from '@esm-front/shared-ui';
import type { ControllerRenderProps, FieldValues } from 'react-hook-form';
import { OtpInputField } from '../components/fields/otp-field';
import { PhoneInputField } from '../components/fields/phone-number-field';
import { ProvidersSelectBox } from '../components/fields/providers-count-select';
import { OrgTypeField } from '../components/fields/service-section';
import { TextField } from '../components/fields/text-field';
import type { FormField } from '../types/forms';

export const renderField = (
	{ type, label, placeholder, description, options }: FormField,
	controllerField: ControllerRenderProps<FieldValues, string>,
) => {
	switch (type) {
		case 'text':
		case 'email':
		case 'password':
			return (
				<TextField
					field={controllerField}
					type={type}
					label={label}
					placeholder={placeholder}
					description={description}
				/>
			);
		case 'phoneInput':
			return (
				<PhoneInputField
					field={controllerField}
					type={type}
					label={label}
					description={description}
				/>
			);
		case 'radio':
			return (
				<OrgTypeField
					field={controllerField}
					label={label}
					description={description}
					options={options!}
				/>
			);
		case 'otp':
			return (
				<OtpInputField
					field={controllerField}
					label={label}
					description={description}
					type="otp"
				/>
			);
		case 'providers-select-count':
			return (
				<ProvidersSelectBox
					field={controllerField}
					label={label}
					options={options!}
					description={description}
					type="providers-select-count"
				/>
			);
		case 'date':
			return (
				<CalendarWithTimeSlots
					field={controllerField}
					label={label}
					description={description}
					type="date"
				/>
			);

		default:
			return <div />;
	}
};
