import type { CountryCode } from 'libphonenumber-js/types.cjs';
import {
	formatPhoneNumberIntl,
	getCountryCallingCode,
} from 'react-phone-number-input';

export function correctPhoneNumber(
	rawNumber: string,
	country: CountryCode = 'UZ',
) {
	if (!rawNumber?.trim()) return '';

	const countryCallingCode = getCountryCallingCode(country);

	try {
		// Remove all non-digit characters except +
		let cleanedNumber = rawNumber.replace(/[^\d+]/g, '');

		// If empty after cleaning, return original
		if (!cleanedNumber) return rawNumber;

		// Handle cases where number starts with 00 (common international dialing prefix)
		if (cleanedNumber.startsWith('00')) {
			cleanedNumber = `+${cleanedNumber.substring(2)}`;
		}

		// If the number starts with multiple +, reduce to one
		cleanedNumber = cleanedNumber.replace(/^\+{2,}/, '+');

		// Handle Uzbek numbers specifically
		if (countryCallingCode === '998') {
			// If number starts with 998 but doesn't have +, add it
			if (cleanedNumber.startsWith('998') && !cleanedNumber.startsWith('+998')) {
				cleanedNumber = `+${cleanedNumber}`;
			}
			// If number starts with 9 (local format for UZ), add +998
			else if (cleanedNumber.startsWith('9') && !cleanedNumber.startsWith('+')) {
				cleanedNumber = `+998${cleanedNumber}`;
			}

			// Format as international number
			return formatPhoneNumberIntl(cleanedNumber);
		}

		// For other countries, just return the cleaned number
		return cleanedNumber;
	} catch (error) {
		return rawNumber;
	}
}
