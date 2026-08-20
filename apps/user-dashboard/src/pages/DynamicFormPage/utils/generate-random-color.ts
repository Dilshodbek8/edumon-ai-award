function getRandomInt(min: number, max: number): number {
	return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateRandomColor(): string {
	const r = getRandomInt(0, 255);
	const g = getRandomInt(0, 255);
	const b = getRandomInt(0, 255);
	return `rgb(${r}, ${g}, ${b})`;
}

export function generateRandomCssColorsList(count: number): string[] {
	const colors: string[] = [];

	for (let i = 0; i < count; i++) {
		colors.push(generateRandomColor());
	}

	return colors;
}

export function getRandomNumberInRange(num: number): number {
	if (num < 10) {
		return Math.random() * (10 - num) + num;
	}
	if (num > 2) {
		return Math.random() * (num - 2) + 2;
	}
	return num;
}
