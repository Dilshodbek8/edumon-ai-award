import { TooltipProvider } from '@esm-front/shared-ui';
import { getTranslations } from 'apps/main-landing/src/utils/i18n';
import TranslationProvider from 'apps/main-landing/src/utils/TranslationProvider';
import type { Metadata, Viewport } from 'next';
import NextTopLoader from 'nextjs-toploader';
import Footer from '../../../components/layout/footer';
import Navbar from '../../../components/layout/navbar';
import ScrollToTop from '../../../components/layout/scroll-to-top';
import ThemeProvider from '../../../components/theme/theme-provider';
import {
	HREFLANG_BY_LOCALE,
	SITE_NAME,
	SITE_URL,
	normalizeLocale,
} from '../../../config/seo';
import { siteConfig } from '../../../config/site';
import { fontDisplay, fontSans } from '../../../lib/fonts';
import '../../../styles/globals.css';
import ReactQueryProvider from '../../../tanstack-query-provider';

interface RootLayoutProps {
	children: React.ReactNode;
	params: { lang: string };
}

export const viewport: Viewport = {
	initialScale: 1,
	maximumScale: 5,
	userScalable: true,
	width: siteConfig.viewportWidth,
	themeColor: [
		{ media: '(prefers-color-scheme: light)', color: '#ffffff' },
		{ media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
	],
	colorScheme: 'light dark',
};

export const metadata: Metadata = {
	metadataBase: new URL(SITE_URL),
	title: {
		default: SITE_NAME,
		template: `%s | ${SITE_NAME}`,
	},
	applicationName: SITE_NAME,
	creator: 'Edumon Team',
	publisher: 'Edumon MChJ',
	formatDetection: {
		email: false,
		address: false,
		telephone: false,
	},
};

export default async function RootLayout({
	children,
	params,
}: RootLayoutProps) {
	const lang = normalizeLocale(params.lang);
	const { resources } = await getTranslations(params.lang);
	return (
		<html
			lang={HREFLANG_BY_LOCALE[lang]}
			suppressHydrationWarning={true}
			className={`${fontSans.variable} ${fontDisplay.variable}`}
		>
			<body className="relative min-h-screen scroll-smooth bg-background text-center antialiased md:text-start overflow-x-hidden">
				<TranslationProvider
					namespaces={['translation']}
					locale={params?.lang}
					resources={resources}
				>
					<TooltipProvider>
						<ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
							<ReactQueryProvider>
								<NextTopLoader
									color="hsl(262.1 83.3% 57.8%)"
									showSpinner={false}
									crawlSpeed={150}
									easing="ease"
									speed={200}
									height={2}
									zIndex={1600}
								/>
								<Navbar />
								<main className="min-h-screen flex-grow">{children}</main>
								<Footer />
								<p
									aria-hidden
									className="inset-x-0 select-none overflow-hidden text-center font-display font-semibold text-5xl text-foreground/[0.05] leading-[0.75] md:text-8xl lg:text-[11rem]"
								>
									EDUMON
								</p>
								<ScrollToTop />
							</ReactQueryProvider>
						</ThemeProvider>
					</TooltipProvider>
				</TranslationProvider>
			</body>
		</html>
	);
}
