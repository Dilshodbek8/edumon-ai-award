export const siteConfig = {
	title: 'Edumon - O‘quv Markazlarini Boshqarish Tizimi',
	description:
		"Edumon — bu ta'lim muassasalari uchun Sun'iy intellekt yordamida avtomatlashtirilgan boshqaruv tizimi. O'quv markazlaringizni samarali boshqaring.",
	keywords: [
		'Edumon',
		'course management',
		'student tracking',
		'education platform',
		'online learning',
		'administration tools',
	],
	authors: [{ name: 'Edumon Team', url: 'https://edumon.uz' }],
	creator: 'Edumon Team',
	colorScheme: 'light',
	viewportWidth: 'device-width',
	icons: [
		{ rel: 'icon', url: '/favicon.ico' },
		{
			rel: 'icon',
			type: 'image/png',
			sizes: '16x16',
			url: '/favicon-16x16.png',
		},
		{
			rel: 'icon',
			type: 'image/png',
			sizes: '32x32',
			url: '/favicon-32x32.png',
		},
		{
			rel: 'apple-touch-icon',
			sizes: '180x180',
			url: '/apple-touch-icon.png',
		},
		{
			rel: 'icon',
			type: 'image/png',
			sizes: '192x192',
			url: '/favicon-192x192.png',
		},
		{
			rel: 'icon',
			type: 'image/png',
			sizes: '512x512',
			url: '/favicon-512x512.png',
		},
	],
	category: 'Education',
};

export type SiteConfig = typeof siteConfig;
