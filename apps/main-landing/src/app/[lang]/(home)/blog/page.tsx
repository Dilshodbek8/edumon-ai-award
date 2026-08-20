import type { TLanguage } from '@esm-front/shared/hooks';
import { AnimatedGridPattern } from '@esm-front/shared-ui';
import type { Metadata } from 'next';
import {
	OG_LOCALE_BY_LOCALE,
	SITE_NAME,
	buildAlternates,
	localeUrl,
	normalizeLocale,
} from '../../../../config/seo';
import { fetchBlogs } from '../../../../actions/blogs';
import BlogsGrid from '../../../../components/blog/blog-grid';
import BlogHeading from '../../../../components/blog/blog-heading';
import { PaginationOnServerSide } from '../../../../components/pagination';

type PageProps = {
	searchParams?: { [key: string]: string | string[] | undefined };
};

const BLOG_META = {
	uz: {
		title: 'Blog — Edumon',
		description:
			"O'quv markazi egasi va o'qituvchilar uchun amaliy maqolalar: davomat boshqaruvi, AI hisobotlar, to'lov tizimi, IELTS testlar va ko'p filialli operatsiyalar bo'yicha qo'llanmalar.",
	},
	ru: {
		title: 'Блог — Edumon',
		description:
			'Практические статьи для владельцев и преподавателей учебных центров: посещаемость, AI-отчёты, платежи, IELTS-тесты и управление сетью филиалов.',
	},
	en: {
		title: 'Blog — Edumon',
		description:
			'Practical articles for education center owners and teachers: attendance management, AI reporting, payments, IELTS testing, and multi-branch operations.',
	},
} as const;

export async function generateMetadata({
	params,
}: {
	params: { lang: TLanguage };
}): Promise<Metadata> {
	const locale = normalizeLocale(params.lang);
	const data = BLOG_META[locale];
	const path = '/blog';
	const url = localeUrl(locale, path);

	return {
		title: data.title,
		description: data.description,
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
	};
}

export const dynamic = 'force-dynamic';

export default async function Blog({ searchParams }: PageProps) {
	const blogs = await fetchBlogs({ searchParams });
	return (
		<section
			id="blog"
			className="flex flex-col items-center justify-center gap-6"
		>
			<div className="container mx-auto flex flex-col items-center justify-center gap-5 px-4 py-12">
				<BlogHeading />
				{blogs?.data?.length ? (
					<BlogsGrid blogs={blogs} />
				) : (
					<div className="py-10 text-center">
						<h3 className="mb-2 font-medium text-xl">No blogs found</h3>
						<p className="text-muted-foreground">Check back later for new content</p>
					</div>
				)}
				<PaginationOnServerSide total={blogs.meta.total} />
			</div>

			<AnimatedGridPattern
				numSquares={30}
				maxOpacity={0.1}
				duration={3}
				repeatDelay={1}
				className="inset-x-0 inset-y-[-30%] h-full skew-y-12 [mask-image:radial-gradient(500px_circle_at_center,white,transparent)]"
			/>
		</section>
	);
}
