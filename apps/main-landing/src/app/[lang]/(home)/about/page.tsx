import type { Metadata } from 'next';
import {
	JsonLd,
	buildBreadcrumbLd,
	buildOrganizationLd,
	// buildTeamLd, // Team section temporarily hidden — see <Team /> below
} from '../../../../components/seo/json-ld';
import AboutStory from '../../../../components/sections/about-story';
// Team section temporarily hidden from the About page.
// import Team from '../../../../components/sections/team';
import {
	type Locale,
	OG_LOCALE_BY_LOCALE,
	SITE_NAME,
	SITE_URL,
	buildAlternates,
	localeUrl,
	normalizeLocale,
} from '../../../../config/seo';

const seoContent: Record<
	Locale,
	{ title: string; description: string; breadcrumb: string }
> = {
	uz: {
		title: 'Biz haqimizda — Edumon jamoasi va asoschilari',
		description:
			"Edumon jamoasi bilan tanishing — bugun o'quv markazlarini boshqaradigan, ertaga esa har bir talabaga bittabir AI repetitorlik beradigan platforma. Asoschilar, rollar va LinkedIn profillari.",
		breadcrumb: 'Biz haqimizda',
	},
	ru: {
		title: 'О нас — команда и основатели Edumon',
		description:
			'Познакомьтесь с командой Edumon — платформы, которая сегодня управляет учебными центрами, а завтра даёт каждому студенту персонального ИИ-репетитора. Основатели, роли и профили LinkedIn.',
		breadcrumb: 'О нас',
	},
	en: {
		title: 'About — the Edumon team & founders',
		description:
			'Meet the team building Edumon — the platform that runs education centers today, and brings one-on-one AI tutoring to every student next. Founders, roles, and LinkedIn profiles.',
		breadcrumb: 'About',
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
		metadataBase: new URL(SITE_URL),
		applicationName: SITE_NAME,
		alternates: {
			canonical: localeUrl(lang, '/about'),
			languages: buildAlternates('/about'),
		},
		openGraph: {
			title: content.title,
			description: content.description,
			url: localeUrl(lang, '/about'),
			siteName: SITE_NAME,
			type: 'profile',
			locale: OG_LOCALE_BY_LOCALE[lang],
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
			googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
		},
	};
}

export default function AboutPage({ params }: { params: { lang: string } }) {
	const lang = normalizeLocale(params.lang);
	const aboutUrl = localeUrl(lang, '/about');

	const orgLd = buildOrganizationLd();
	// Team structured data is emitted only while the Team section is visible —
	// schema.org Person nodes must match on-page content.
	// const teamLd = buildTeamLd();
	const breadcrumbLd = buildBreadcrumbLd([
		{ name: SITE_NAME, url: localeUrl(lang, '') },
		{ name: seoContent[lang].breadcrumb, url: aboutUrl },
	]);

	return (
		<div className="relative">
			<JsonLd id="ld-about-organization" data={orgLd} />
			{/* <JsonLd id="ld-about-team" data={teamLd} /> */}
			<JsonLd id="ld-about-breadcrumb" data={breadcrumbLd} />

			<div className="container flex flex-col gap-24 pt-24 pb-24 md:gap-32 md:pt-24 md:pb-32">
				<AboutStory />
				{/* <Team showAboutCta={false} /> */}
			</div>
		</div>
	);
}
