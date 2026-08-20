import type { AdminAuthSchemaType } from '../schema';

export function createPayload(values: AdminAuthSchemaType) {
	const cleanedPhoneNumber = values.phone_number.replace(/[^0-9]/g, '');
	values.phone_number = `+${cleanedPhoneNumber}`;
	const payload = {
		phone_number: values.phone_number,
		password: values.password,
		remember_me: true,
	};
	return payload;
}
