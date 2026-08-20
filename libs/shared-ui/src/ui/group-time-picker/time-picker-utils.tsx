export function isValidHour(value: string) {
	return value.includes(':');
}

export function isValidMinuteOrSecond(value: string) {
	return value.includes(':');
}

type GetValidNumberConfig = { max: number; min?: number; loop?: boolean };

export function getValidNumber(
	value: string,
	{ max, min = 0, loop = false }: GetValidNumberConfig,
) {
	let numericValue = Number(value);

	if (!Number.isNaN(numericValue)) {
		if (!loop) {
			if (numericValue > max) numericValue = max;
			if (numericValue < min) numericValue = min;
		} else {
			if (numericValue > max) numericValue = min;
			if (numericValue < min) numericValue = max;
		}
		return numericValue.toString().padStart(2, '0');
	}

	return '00';
}

export function getValidHour(value: string) {
	if (isValidHour(value)) return value.split(':')[0];
	return getValidNumber(value, { max: 23 });
}

export function getValidMinuteOrSecond(value: string) {
	if (isValidMinuteOrSecond(value)) return value.split(':')[1];
	return getValidNumber(value, { max: 59 });
}

type GetValidArrowNumberConfig = {
	min: number;
	max: number;
	step: number;
};

export function getValidArrowNumber(
	value: string,
	{ min, max, step }: GetValidArrowNumberConfig,
) {
	let numericValue = Number.parseInt(value, 10);
	if (!Number.isNaN(numericValue)) {
		numericValue += step;
		return getValidNumber(String(numericValue), { min, max, loop: true });
	}
	return '00';
}

export function getValidArrowHour(value: string, step: number) {
	return getValidArrowNumber(value, { min: 0, max: 23, step });
}

export function getValidArrowMinuteOrSecond(value: string, step: number) {
	return getValidArrowNumber(value, { min: 0, max: 59, step });
}

export function setMinutes(date: string, value: string) {
	const minutes = getValidMinuteOrSecond(value);
	const parts = date.split(':');

	parts[1] = minutes;
	const newDate = parts;

	return newDate.join(':');
}

export function setHours(date: string, value: string) {
	const hours = getValidHour(value);
	const parts = date.split(':');
	parts[0] = hours;
	const newDate = parts;
	return newDate.join(':');
}

export type TimePickerType = 'minutes' | 'hours';
export type Period = 'AM' | 'PM';

export function setDateByType(
	date: string,
	value: string,
	type: TimePickerType,
) {
	switch (type) {
		case 'minutes':
			return setMinutes(date, value);
		case 'hours':
			return setHours(date, value);
		default:
			return date;
	}
}

export function getDateByType(date: string, type: TimePickerType) {
	switch (type) {
		case 'minutes':
			return getValidMinuteOrSecond(date);
		case 'hours':
			return getValidHour(date);
		default:
			return '00';
	}
}

export function getArrowByType(
	value: string,
	step: number,
	type: TimePickerType,
) {
	switch (type) {
		case 'minutes':
			return getValidArrowMinuteOrSecond(value, step);
		case 'hours':
			return getValidArrowHour(value, step);
		default:
			return '00';
	}
}
