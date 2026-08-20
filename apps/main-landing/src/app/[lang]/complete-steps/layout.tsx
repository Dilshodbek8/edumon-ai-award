import type { TLanguage } from '@esm-front/shared/hooks';
import type { Metadata } from 'next';
import ThemeProvider from '../../../components/theme/theme-provider';
import { siteConfig } from '../../../config/site';
import { fontDisplay, fontSans } from '../../../lib/fonts';
import '../../../styles/globals.css';

export async function generateMetadata({
	params: { lang },
}: {
	params: { lang: TLanguage };
}): Promise<Metadata> {
	const fallbackTranslation = {
		en: 'Your application has been successfully submitted',
		ru: 'Ваша заявка успешно отправлена',
		uz: 'Arizangiz muvaffaqiyatli yuborildi',
	};

	const fallbackDescription = {
		en: 'Thank you for choosing us. We will get in touch with you shortly.',
		ru: 'Спасибо за выбор нас. Мы свяжемся с вами в ближайшее время.',
		uz: 'Bizni tanlaganingiz uchun rahmat. Siz bilan tez orada aloqaga chiqamiz.',
	};

	const title = fallbackTranslation[lang] || fallbackTranslation.en;
	const description = fallbackDescription[lang] || fallbackDescription.en;

	return {
		title,
		description,
		icons: siteConfig.icons,
	};
}

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html
			lang="en"
			suppressHydrationWarning
			className={`${fontSans.variable} ${fontDisplay.variable}`}
		>
			<body className="min-h-screen bg-background antialiased">
				<ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
					<div className="utility-shell flex min-h-screen flex-col">
						<main className="flex-grow">{children}</main>
					</div>
				</ThemeProvider>
			</body>
		</html>
	);
}
