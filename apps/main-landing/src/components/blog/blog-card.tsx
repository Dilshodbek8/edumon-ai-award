import { useTranslationHook, useLocale } from '@esm-front/shared/hooks';
import { cn } from '@esm-front/shared-ui';
import type { TBlog } from '@esm-front/shared/types';
import { format } from 'date-fns';
import Image from 'next/image';
import Link from 'next/link';

interface BlogCardProps {
	blog: TBlog;
	imageUrl: string;
	blogImageLoading: boolean;
}

const blurDataURL =
	'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/wcAAgAB/1h8JAAAAABJRU5ErkJggg==';

const BlogCard = ({ blog, imageUrl, blogImageLoading }: BlogCardProps) => {
	const { currentLocale } = useLocale();
	const { translate } = useTranslationHook();

	return (
		<Link
			href={`/blog/${blog.id}`}
			className="group relative z-50 overflow-hidden rounded-2xl border shadow-lg transition-all hover:shadow-2xl bg-background w-full min-w-80"
		>
			<div className="relative flex h-full flex-col">
				<div className="relative aspect-video overflow-hidden">
					<Image
						src={imageUrl}
						alt={translate(blog, 'title')}
						suppressHydrationWarning
						width={500}
						height={300}
						placeholder="blur"
						blurDataURL={blurDataURL}
						className={cn(
							'w-full h-full object-cover transition-transform duration-300 group-hover:scale-105',
							blogImageLoading && 'blur-sm',
						)}
						priority={false}
					/>
					<div className="absolute inset-0 bg-black bg-opacity-0 transition-all duration-300 group-hover:bg-opacity-10" />
				</div>

				<div className="flex flex-grow flex-col justify-between gap-3 bg-background p-6">
					<div>
						<h2
							suppressHydrationWarning={true}
							className="line-clamp-2 font-semibold text-foreground text-xl tracking-wide"
						>
							{translate(blog, 'title')}
						</h2>
					</div>

					<p suppressHydrationWarning className="text-muted-foreground text-sm">
						{format(new Date(blog?.createdAt), 'dd MMM yyyy', {
							locale: currentLocale,
						})}
					</p>
				</div>
			</div>
		</Link>
	);
};

export default BlogCard;
