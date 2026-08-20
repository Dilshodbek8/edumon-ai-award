export function generateLinearGradient(direction: string, colors: string[]) {
	if (!Array.isArray(colors) || colors.length < 2) {
		throw new Error(
			'At least two colors are required to generate a linear gradient.',
		);
	}

	const colorStops = colors.join(', ');
	return `linear-gradient(${direction}, ${colorStops})`;
}
