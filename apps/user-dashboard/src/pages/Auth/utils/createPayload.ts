import type {
	ForgotFormSchemaType,
	LoginFormSchemaType,
	ResetPasswordSchemaType,
} from '../schema';

export function createPayload(values: LoginFormSchemaType) {
	const cleanedPhoneNumber = values.phone_number.replace(/[^0-9]/g, '');
	values.phone_number = `+${cleanedPhoneNumber}`;
	const payload = {
		phone_number: values.phone_number,
		password: values.password.split(' ').join(''),
		remember_me: values?.remember,
	};
	return payload;
}

export function createForgotPayload(values: ForgotFormSchemaType) {
	const cleanedPhoneNumber = values.phone_number.replace(/[^0-9]/g, '');
	values.phone_number = `+${cleanedPhoneNumber}`;
	const payload = {
		phone_number: values.phone_number,
	};
	return payload;
}

export function createResetPasswordPayload(values: ResetPasswordSchemaType) {
	const payload = {
		password: values.password.split(' ').join(''),
		confirm_password: values.confirm_password.split(' ').join(''),
	};
	return payload;
}
