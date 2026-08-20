import type { TLanguage } from '@esm-front/shared/hooks';
import type { TBlog } from '@esm-front/shared/types';
import type { Metadata } from 'next';
import React from 'react';
import { fetchBlog } from '../../../../../actions/blogs';
import BlogDetailsPreview from '../../../../../components/blog/blog-details';
import {
	JsonLd,
	buildBreadcrumbLd,
} from '../../../../../components/seo/json-ld';
import {
	HREFLANG_BY_LOCALE,
	OG_LOCALE_BY_LOCALE,
	SITE_NAME,
	SITE_URL,
	buildAlternates,
	localeUrl,
	normalizeLocale,
} from '../../../../../config/seo';

interface Props {
	params: {
		blogId: string;
		lang: TLanguage;
	};
}

const cachedFetchBlog = React.cache(fetchBlog);

const FALLBACK_TITLES: Record<TLanguage, string> = {
	en: 'Blog not found',
	ru: 'Блог не найден',
	uz: 'Blog topilmadi',
};

const FALLBACK_DESCRIPTIONS: Record<TLanguage, string> = {
	en: 'The blog you are looking for might have been removed or does not exist.',
	ru: 'Возможно, блог был удалён или не существует.',
	uz: 'Siz izlayotgan blog o‘chirilgan yoki mavjud emas bo‘lishi mumkin.',
};

const SECTION_LABELS: Record<TLanguage, string> = {
	en: 'Blog',
	ru: 'Блог',
	uz: 'Blog',
};

function stripHtml(value: string | undefined): string {
	if (!value) return '';
	return value
		.replace(/<[^>]+>/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

function pickLocaleField(blog: TBlog, base: 'title' | 'content', lang: TLanguage) {
	const order: TLanguage[] = [lang, 'uz', 'ru', 'en'];
	for (const candidate of order) {
		const key = `${base}_${candidate}` as keyof TBlog;
		const value = blog[key];
		if (typeof value === 'string' && value.trim().length > 0) {
			return value;
		}
	}
	return '';
}

export async function generateMetadata({
	params,
}: Props): Promise<Metadata> {
	const { blogId } = params;
	const lang = normalizeLocale(params.lang) as TLanguage;
	const path = `/blog/${blogId}`;
	const url = localeUrl(lang, path);

	const blog = await cachedFetchBlog({ blogId });

	if (!blog) {
		return {
			title: FALLBACK_TITLES[lang],
			description: FALLBACK_DESCRIPTIONS[lang],
			alternates: { canonical: url },
			robots: { index: false, follow: true },
		};
	}

	const title = pickLocaleField(blog as TBlog, 'title', lang) || FALLBACK_TITLES[lang];
	const rawContent = pickLocaleField(blog as TBlog, 'content', lang);
	const description = stripHtml(rawContent).slice(0, 160) ||
		FALLBACK_DESCRIPTIONS[lang];
	const imageUrl = (blog as TBlog).image?.url || (blog as TBlog).img?.url;

	return {
		title,
		description,
		alternates: {
			canonical: url,
			languages: buildAlternates(path),
		},
		openGraph: {
			title,
			description,
			url,
			siteName: SITE_NAME,
			type: 'article',
			locale: OG_LOCALE_BY_LOCALE[lang],
			publishedTime: (blog as TBlog).createdAt,
			modifiedTime: (blog as TBlog).updatedAt,
			images: imageUrl
				? [{ url: imageUrl, alt: title }]
				: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: title }],
		},
		twitter: {
			card: 'summary_large_image',
			title,
			description,
			images: imageUrl ? [imageUrl] : ['/og-image.jpg'],
		},
	};
}

export const dynamic = 'force-dynamic';

export default async function BlogDetails({ params }: Props) {
	const { blogId } = params;
	const lang = normalizeLocale(params.lang) as TLanguage;
	const blog = await cachedFetchBlog({ blogId });

	const title = blog
		? pickLocaleField(blog as TBlog, 'title', lang) || FALLBACK_TITLES[lang]
		: FALLBACK_TITLES[lang];
	const rawContent = blog ? pickLocaleField(blog as TBlog, 'content', lang) : '';
	const description = stripHtml(rawContent).slice(0, 280) ||
		FALLBACK_DESCRIPTIONS[lang];
	const imageUrl = blog
		? (blog as TBlog).image?.url || (blog as TBlog).img?.url
		: undefined;

	const blogUrl = localeUrl(lang, `/blog/${blogId}`);
	const blogIndexUrl = localeUrl(lang, '/blog');

	const articleLd = blog
		? {
				'@context': 'https://schema.org',
				'@type': 'BlogPosting',
				'@id': `${blogUrl}#article`,
				headline: title,
				description,
				inLanguage: HREFLANG_BY_LOCALE[lang],
				datePublished: (blog as TBlog).createdAt,
				dateModified: (blog as TBlog).updatedAt,
				url: blogUrl,
				mainEntityOfPage: blogUrl,
				image: imageUrl ? [imageUrl] : [`${SITE_URL}/og-image.jpg`],
				author: {
					'@type': 'Organization',
					name: SITE_NAME,
					url: SITE_URL,
				},
				publisher: { '@id': `${SITE_URL}/#organization` },
			}
		: undefined;

	const breadcrumbLd = buildBreadcrumbLd([
		{ name: SECTION_LABELS[lang], url: blogIndexUrl },
		{ name: title, url: blogUrl },
	]);

	return (
		<div className="min-h-screen p-4">
			{articleLd ? <JsonLd id="ld-article" data={articleLd} /> : null}
			<JsonLd id="ld-breadcrumb" data={breadcrumbLd} />
			<BlogDetailsPreview blog={blog as TBlog} />
		</div>
	);
}
