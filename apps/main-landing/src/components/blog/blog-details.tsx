'use client';

import { useTranslationHook, useLocale } from '@esm-front/shared/hooks';
import { buttonVariants, cn, MinimalTiptapEditor } from '@esm-front/shared-ui';
import type { TBlog } from '@esm-front/shared/types';
import { format, isValid } from 'date-fns';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

const BlogDetailsPreview = ({ blog }: { blog: TBlog }) => {
	const { translate } = useTranslationHook();
	const { currentLocale } = useLocale();
	const { t } = useTranslation();

	const formatDate = (dateString?: string) => {
		if (!dateString) return '';

		try {
			const date = new Date(dateString);
			if (!isValid(date)) return '';

			return format(date, 'dd MMM yyyy', {
				locale: currentLocale,
			});
		} catch (error) {
			console.error('Error formatting date:', error);
			return '';
		}
	};

	return (
		<div className="mx-auto mt-20 min-h-screen max-w-full md:max-w-5xl">
			<Link
				href="/blog"
				className={cn(
					buttonVariants({ variant: 'secondary', size: 'sm' }),
					'mb-2 flex w-max items-center gap-2',
				)}
			>
				<ArrowLeft className="h-4 w-4" />
				{t('Ortga qaytish')}
			</Link>
			<div className="mb-5 flex flex-col lg:flex-row w-full items-center justify-between border-foreground/20 border-b pb-5">
				<h2
					suppressHydrationWarning={true}
					className="mb-5 lg:line-clamp-2 line-clamp-none lg:max-w-4xl max-w-full font-medium text-2xl lg:text-3xl text-foreground lg:tracking-wide tracking-normal group-hover:underline"
				>
					{translate(blog, 'title')}
				</h2>
				<p
					suppressHydrationWarning={true}
					className="text-muted-foreground text-sm"
				>
					{formatDate(blog?.createdAt)}
				</p>
			</div>

			<MinimalTiptapEditor
				readOnly={true}
				hideToolbar
				organizationId={'1'}
				value={translate(blog, 'content')}
				className="border-none outline-none"
				immediatelyRender={false}
			/>
		</div>
	);
};

export default BlogDetailsPreview;
