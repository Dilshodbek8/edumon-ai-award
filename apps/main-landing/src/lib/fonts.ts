import { Fraunces, Plus_Jakarta_Sans } from 'next/font/google';

export const fontSans = Plus_Jakarta_Sans({
	variable: '--font-sans',
	subsets: ['latin', 'latin-ext'],
	display: 'swap',
	weight: ['300', '400', '500', '600', '700', '800'],
	preload: true,
});

// Fraunces is loaded as a variable font (no weight prop) so the opsz
// axis can drive optical sizing on hero/H1 vs. inline H3 use cases.
export const fontDisplay = Fraunces({
	variable: '--font-display',
	subsets: ['latin', 'latin-ext'],
	display: 'swap',
	style: ['normal', 'italic'],
	axes: ['opsz', 'SOFT'],
	preload: true,
});
