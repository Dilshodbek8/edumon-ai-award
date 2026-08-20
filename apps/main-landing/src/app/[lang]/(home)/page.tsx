import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import {
	type Locale,
	OG_LOCALE_BY_LOCALE,
	SITE_NAME,
	SITE_URL,
	buildAlternates,
	localeUrl,
	normalizeLocale,
} from '../../../config/seo';
import {
	JsonLd,
	buildBreadcrumbLd,
	buildFaqLd,
	buildOrganizationLd,
	buildSoftwareApplicationLd,
	// buildTeamLd, // Team section temporarily hidden — see <Team /> below
	buildWebSiteLd,
} from '../../../components/seo/json-ld';
import { getFaqs } from '../../../data/faqs';
import Hero from '../../../components/sections/hero-main/hero-section';
import TrustBand from '../../../components/sections/trust-band';

// Skeleton heights approximate each section's real rendered height — a close
// match keeps scroll anchoring stable while the dynamic chunk loads.
const Pillars = dynamic(() => import('../../../components/sections/pillars'), {
	loading: () => <SectionSkeleton heightClass="min-h-[1800px]" />,
});
const HowItWorks = dynamic(
	() => import('../../../components/sections/how-it-works'),
	{ loading: () => <SectionSkeleton heightClass="min-h-[400px]" /> },
);
const Personas = dynamic(
	() => import('../../../components/sections/personas'),
	{ loading: () => <SectionSkeleton heightClass="min-h-[400px]" /> },
);
const DataManagement = dynamic(
	() => import('../../../components/sections/data-management'),
	{ loading: () => <SectionSkeleton heightClass="min-h-[400px]" /> },
);
const Comparison = dynamic(
	() => import('../../../components/sections/comparison'),
	{ loading: () => <SectionSkeleton heightClass="min-h-[900px]" /> },
);
const Testimonials = dynamic(
	() => import('../../../components/sections/testimonials'),
	{ loading: () => <SectionSkeleton heightClass="min-h-[400px]" /> },
);
// Team section temporarily hidden from the landing page.
// const Team = dynamic(() => import('../../../components/sections/team'), {
// 	loading: () => <SectionSkeleton heightClass="min-h-[900px]" />,
// });
const Pricing = dynamic(
	() => import('../../../components/sections/pricing/pricing-section'),
	{ loading: () => <SectionSkeleton heightClass="min-h-[750px]" /> },
);
const FAQs = dynamic(() => import('../../../components/sections/faq'), {
	loading: () => <SectionSkeleton heightClass="min-h-[400px]" />,
});
const FinalCta = dynamic(
	() => import('../../../components/sections/final-cta'),
	{ loading: () => <SectionSkeleton heightClass="min-h-[300px]" /> },
);

function SectionSkeleton({ heightClass }: { heightClass: string }) {
	return (
		<div
			aria-hidden
			className={`${heightClass} w-full animate-pulse rounded-2xl bg-muted/30`}
		/>
	);
}

const seoContent: Record<
	Locale,
	{
		title: string;
		description: string;
		keywords: string;
		homeName: string;
	}
> = {
	uz: {
		title:
			"Edumon — O'quv markazlari uchun AI boshqaruv tizimi | Davomat, To'lov, Ish haqi",
		description:
			"O'quv markazingizni Excel'dan yagona platformaga o'tkazing. Davomat, Payme to'lovlar, ish haqi, AI hisobotlar va ota-onalar bilan SMS aloqa — bittada. 80+ markaz tanlovi.",
		keywords:
			"o'quv markazi boshqaruv tizimi, ta'lim markazi dasturi, IELTS platforma, talabalar davomat, Payme to'lov, AI ta'lim, Edumon",
		homeName: 'Bosh sahifa',
	},
	ru: {
		title:
			'Edumon — AI-система управления учебным центром | Посещаемость, оплата, зарплата',
		description:
			'Переведите учебный центр с Excel на единую платформу. Посещаемость, платежи через Payme, зарплата, AI-отчёты и SMS родителям — в одном месте. Выбор 80+ центров.',
		keywords:
			'программа для учебного центра, система управления учебным центром, CRM для образовательного центра, IELTS платформа, учёт студентов, Payme, AI образование, Edumon',
		homeName: 'Главная',
	},
	en: {
		title:
			'Edumon — AI Management Platform for Education Centers | Attendance, Payments, Payroll',
		description:
			'Move your education center from Excel to one platform. Attendance, Payme payments, payroll, AI reports, and parent SMS — all in one. Trusted by 80+ centers.',
		keywords:
			'education center management software, LMS for tutoring centers, IELTS test platform, private school management system, student tracking, AI education, Edumon',
		homeName: 'Home',
	},
};

export async function generateMetadata({
	params,
}: {
	params: { lang: string };
}): Promise<Metadata> {
	const lang = normalizeLocale(params.lang);
	const content = seoContent[lang];

	return {
		title: content.title,
		description: content.description,
		keywords: content.keywords,
		metadataBase: new URL(SITE_URL),
		applicationName: SITE_NAME,
		category: 'education',
		alternates: {
			canonical: localeUrl(lang, ''),
			languages: buildAlternates(''),
		},
		openGraph: {
			title: content.title,
			description: content.description,
			url: localeUrl(lang, ''),
			siteName: SITE_NAME,
			type: 'website',
			locale: OG_LOCALE_BY_LOCALE[lang],
			alternateLocale: Object.values(OG_LOCALE_BY_LOCALE).filter(
				(l) => l !== OG_LOCALE_BY_LOCALE[lang],
			),
		},
		twitter: {
			card: 'summary_large_image',
			title: content.title,
			description: content.description,
			site: '@edumon_uz',
		},
		robots: {
			index: true,
			follow: true,
			'max-image-preview': 'large',
			'max-snippet': -1,
			'max-video-preview': -1,
			googleBot: {
				index: true,
				follow: true,
				'max-image-preview': 'large',
				'max-snippet': -1,
				'max-video-preview': -1,
			},
		},
		icons: {
			icon: [
				{ url: '/favicon.ico', sizes: 'any' },
				{ url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
				{ url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
				{
					url: '/android-chrome-192x192.png',
					sizes: '192x192',
					type: 'image/png',
				},
				{
					url: '/android-chrome-512x512.png',
					sizes: '512x512',
					type: 'image/png',
				},
			],
			apple: '/apple-touch-icon.png',
		},
		manifest: '/site.webmanifest',
		other: {
			'format-detection': 'telephone=no',
		},
	};
}

export default function Home({ params }: { params: { lang: string } }) {
	const lang = normalizeLocale(params.lang);
	const faqs = getFaqs(lang);
	const homeUrl = localeUrl(lang, '');

	const orgLd = buildOrganizationLd();
	const websiteLd = buildWebSiteLd(lang);
	const softwareLd = buildSoftwareApplicationLd(lang);
	// Team structured data is emitted only while the Team section is visible —
	// schema.org Person nodes must match on-page content.
	// const teamLd = buildTeamLd();
	const faqLd = buildFaqLd(faqs);
	const breadcrumbLd = buildBreadcrumbLd([
		{ name: seoContent[lang].homeName, url: homeUrl },
	]);

	return (
		<div className="relative">
			<JsonLd id="ld-organization" data={orgLd} />
			<JsonLd id="ld-website" data={websiteLd} />
			<JsonLd id="ld-software" data={softwareLd} />
			{/* <JsonLd id="ld-team" data={teamLd} /> */}
			<JsonLd id="ld-faq" data={faqLd} />
			<JsonLd id="ld-breadcrumb" data={breadcrumbLd} />
			<Hero />
			<TrustBand />
			<div className="container flex flex-col gap-24 py-16 md:gap-32 md:py-24 lg:gap-40">
				<Pillars />
				<HowItWorks />
				<Personas />
				<DataManagement />
				<Comparison />
				<Testimonials />
				{/* <Team /> */}
				<Pricing />
				<FAQs />
				<FinalCta />
			</div>
		</div>
	);
}
