import { Toaster, TooltipProvider } from '@esm-front/shared-ui';
import NextTopLoader from 'nextjs-toploader';
import ScrollToTop from '../../../components/layout/scroll-to-top';
import ThemeProvider from '../../../components/theme/theme-provider';
import BookDemoNavbar from '../../../features/on-boarding/components/book-demo-navbar';
import { fontDisplay, fontSans } from '../../../lib/fonts';
import '../../../styles/globals.css';
import ReactQueryProvider from '../../../tanstack-query-provider';

import type { TLanguage } from '@esm-front/shared/hooks';
import type { Metadata, Viewport } from 'next';
import {
	HREFLANG_BY_LOCALE,
	OG_LOCALE_BY_LOCALE,
	SITE_NAME,
	SITE_URL,
	buildAlternates,
	localeUrl,
	normalizeLocale,
} from '../../../config/seo';
import { siteConfig } from '../../../config/site';

export async function generateMetadata({
	params,
}: {
	params: { lang: TLanguage };
}): Promise<Metadata> {
	const locale = normalizeLocale(params.lang);

	const meta: Record<typeof locale, { title: string; description: string }> = {
		en: {
			title: 'Book a demo',
			description:
				'Book a free 30-minute Edumon demo at your education center — our team comes to you and shows it live. No commitment after the demo.',
		},
		ru: {
			title: 'Записаться на демо',
			description:
				'Бесплатное 30-минутное демо Edumon — приедем к вам в центр и покажем вживую. После демо — без обязательств.',
		},
		uz: {
			title: 'Demo band qilish',
			description:
				"Edumon'ning 30 daqiqalik bepul demosi. Markazingizga kelib, jonli ko'rsatamiz. Demo'dan keyin majburiyat yo'q.",
		},
	};

	const path = '/book-demo';
	const url = localeUrl(locale, path);
	const data = meta[locale];

	return {
		metadataBase: new URL(SITE_URL),
		title: data.title,
		description: data.description,
		applicationName: SITE_NAME,
		alternates: {
			canonical: url,
			languages: buildAlternates(path),
		},
		openGraph: {
			title: data.title,
			description: data.description,
			url,
			siteName: SITE_NAME,
			type: 'website',
			locale: OG_LOCALE_BY_LOCALE[locale],
		},
		twitter: {
			card: 'summary_large_image',
			title: data.title,
			description: data.description,
		},
		robots: {
			index: true,
			follow: true,
		},
		icons: siteConfig.icons,
	};
}

export const viewport: Viewport = {
	width: 'device-width',
	height: 'device-height',
	initialScale: 1.0,
	maximumScale: 5.0,
	userScalable: true,
	themeColor: [
		{ media: '(prefers-color-scheme: light)', color: '#ffffff' },
		{ media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
	],
};

export default function CommerceLayout({
	children,
	params,
}: {
	children: React.ReactNode;
	params: { lang: string };
}) {
	const locale = normalizeLocale(params?.lang);
	return (
		<html
			lang={HREFLANG_BY_LOCALE[locale]}
			suppressHydrationWarning
			className={`${fontSans.variable} ${fontDisplay.variable}`}
		>
			<body className="bg-background antialiased">
				<TooltipProvider>
					<Toaster />
					<ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
						<ReactQueryProvider>
							<div className="utility-shell flex flex-col items-center justify-center">
								<BookDemoNavbar />
								<NextTopLoader
									color="hsl(262.1 83.3% 57.8%)"
									showSpinner={false}
									crawlSpeed={150}
									easing="ease"
									speed={200}
									height={2}
									zIndex={1600}
								/>
								{children}
							</div>
							<ScrollToTop />
						</ReactQueryProvider>
					</ThemeProvider>
				</TooltipProvider>
			</body>
		</html>
	);
}
