import {
	HREFLANG_BY_LOCALE,
	type Locale,
	LOCALES,
	SITE_NAME,
	SITE_URL,
	localeUrl,
} from '../../config/seo';
import { TEAM, type TeamMember } from '../../data/team';

type JsonLdData = Record<string, unknown> | Array<Record<string, unknown>>;

type JsonLdProps = {
	id?: string;
	data: JsonLdData;
};

const LINE_SEP_RE = /\u2028/g;
const PARA_SEP_RE = /\u2029/g;

function serializeLd(data: JsonLdData): string {
	return JSON.stringify(data)
		.replace(/</g, '\\u003c')
		.replace(/>/g, '\\u003e')
		.replace(/&/g, '\\u0026')
		.replace(LINE_SEP_RE, '\\u2028')
		.replace(PARA_SEP_RE, '\\u2029');
}

export function JsonLd({ id, data }: JsonLdProps) {
	return (
		<script id={id} type="application/ld+json" suppressHydrationWarning>
			{serializeLd(data)}
		</script>
	);
}

export function buildOrganizationLd() {
	return {
		'@context': 'https://schema.org',
		'@type': 'Organization',
		'@id': `${SITE_URL}/#organization`,
		name: SITE_NAME,
		legalName: 'Edumon MChJ',
		url: SITE_URL,
		logo: {
			'@type': 'ImageObject',
			url: `${SITE_URL}/android-chrome-512x512.png`,
			width: 512,
			height: 512,
		},
		sameAs: [
			'https://t.me/edumon_uz',
			'https://www.instagram.com/edumon.uz',
			'https://www.youtube.com/@edumon',
		],
		contactPoint: [
			{
				'@type': 'ContactPoint',
				contactType: 'sales',
				email: 'sales@edumon.uz',
				availableLanguage: ['uz', 'ru', 'en'],
				areaServed: ['UZ', 'KZ', 'KG', 'TJ'],
			},
			{
				'@type': 'ContactPoint',
				contactType: 'customer support',
				email: 'support@edumon.com',
				availableLanguage: ['uz', 'ru', 'en'],
			},
		],
		address: {
			'@type': 'PostalAddress',
			streetAddress: 'Bel Tepa 24J/19',
			addressLocality: 'Toshkent',
			addressRegion: 'Shayhontohur',
			addressCountry: 'UZ',
		},
		// Founders linked by @id so Google can resolve them to the Person nodes
		// emitted by buildTeamLd() — this is a core Start-tier verification signal.
		founder: TEAM.filter((m) => m.founder).map((m) => ({
			'@id': `${SITE_URL}/#person-${m.id}`,
		})),
	};
}

/**
 * schema.org `Person` for a founder / team member. `sameAs: [linkedin]` and
 * `worksFor` are the fields Google's startup-verification filter cross-checks
 * against the public LinkedIn profile.
 */
export function buildPersonLd(member: TeamMember) {
	return {
		'@context': 'https://schema.org',
		'@type': 'Person',
		'@id': `${SITE_URL}/#person-${member.id}`,
		name: member.name,
		jobTitle: member.role,
		// Only emit `image` when a real photo exists — an empty path would
		// serialize to the bare site URL and ship a broken ImageObject.
		...(member.photo ? { image: `${SITE_URL}${member.photo}` } : {}),
		url: `${SITE_URL}/about`,
		sameAs: [member.linkedin],
		worksFor: { '@id': `${SITE_URL}/#organization` },
		...(member.location
			? {
					homeLocation: {
						'@type': 'Place',
						name: member.location,
					},
				}
			: {}),
	};
}

/** All team members as an array of Person nodes for a single <JsonLd> tag. */
export function buildTeamLd(members: TeamMember[] = TEAM) {
	return members.map(buildPersonLd);
}

export function buildWebSiteLd(locale: Locale) {
	return {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		'@id': `${SITE_URL}/#website`,
		url: SITE_URL,
		name: SITE_NAME,
		inLanguage: HREFLANG_BY_LOCALE[locale],
		publisher: { '@id': `${SITE_URL}/#organization` },
		potentialAction: {
			'@type': 'SearchAction',
			target: `${SITE_URL}/${locale}/blog?search={search_term_string}`,
			'query-input': 'required name=search_term_string',
		},
	};
}

const SOFTWARE_DESCRIPTION: Record<Locale, string> = {
	uz: "Ta'lim markazlari uchun yagona boshqaruv tizimi: jadval, davomat, to'lovlar, ish haqi, AI hisobotlar va ota-onalar bilan aloqa.",
	ru: 'Платформа управления образовательным центром: расписание, посещаемость, платежи, зарплата, ИИ-отчёты, родительские уведомления.',
	en: 'All-in-one operating system for private education centers: schedules, attendance, payments, payroll, AI reports, and parent notifications.',
};

export function buildSoftwareApplicationLd(locale: Locale) {
	return {
		'@context': 'https://schema.org',
		'@type': 'SoftwareApplication',
		'@id': `${SITE_URL}/#software`,
		name: SITE_NAME,
		applicationCategory: 'BusinessApplication',
		applicationSubCategory: 'EducationManagement',
		operatingSystem: 'Web, iOS, Android',
		url: localeUrl(locale, ''),
		inLanguage: LOCALES.map((l) => HREFLANG_BY_LOCALE[l]),
		description: SOFTWARE_DESCRIPTION[locale],
		offers: {
			'@type': 'AggregateOffer',
			priceCurrency: 'UZS',
			lowPrice: '299000',
			highPrice: '4900000',
			offerCount: '3',
		},
		aggregateRating: {
			'@type': 'AggregateRating',
			ratingValue: '4.9',
			ratingCount: '80',
			bestRating: '5',
			worstRating: '1',
		},
		publisher: { '@id': `${SITE_URL}/#organization` },
	};
}

export function buildFaqLd(faqs: Array<{ question: string; answer: string }>) {
	return {
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: faqs.map(({ question, answer }) => ({
			'@type': 'Question',
			name: question,
			acceptedAnswer: {
				'@type': 'Answer',
				text: answer,
			},
		})),
	};
}

export function buildBreadcrumbLd(items: Array<{ name: string; url: string }>) {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, idx) => ({
			'@type': 'ListItem',
			position: idx + 1,
			name: item.name,
			item: item.url,
		})),
	};
}
