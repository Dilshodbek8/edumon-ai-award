import type { CurrencyEnums } from '../enum';

export function formatCurrency(
	amount: number,
	locale = 'en-US',
	currency = 'UZS',
	fractionDigits?: number, // Default to 2 decimal places
	_isShowCurrency = false,
) {
	const formatter = new Intl.NumberFormat(locale, {
		style: 'decimal',
		currency: currency,
		minimumFractionDigits: fractionDigits,
		maximumFractionDigits: fractionDigits,
	});

	let formattedAmount = formatter.format(amount);

	if (locale === 'uz-UZ') {
		const isNegative = amount < 0;
		const digits = fractionDigits !== undefined ? fractionDigits : 2;
		const [intPart, decPart = ''] = Math.abs(amount).toFixed(digits).split('.');
		const intWithSpaces = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
		const showDecimal = decPart.length > 0 && /[1-9]/.test(decPart);

		formattedAmount = `${isNegative ? '-' : ''}${intWithSpaces}${
			showDecimal ? `.${decPart}` : ''
		} so'm`;
	} else if (locale === 'en-US') {
		formattedAmount += ' soum';
	} else if (locale === 'ru-RU') {
		formattedAmount += ' сум';
	}

	return formattedAmount;
}

export function formatAmount(amount: number, currency: CurrencyEnums) {
	return formatCurrency(amount, 'uz-UZ', currency);
}
