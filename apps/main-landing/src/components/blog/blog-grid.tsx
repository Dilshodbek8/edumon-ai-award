'use client';

import { useFileUrl } from '@esm-front/shared/hooks';
import type { APIResponse } from '@esm-front/shared/types';
import type { TBlog } from '@esm-front/shared/types';
import BlogCard from './blog-card';

interface Props {
	blogs: APIResponse<TBlog>;
}

function BlogItem({ blog }: { blog: TBlog }) {
	const { url, isLoading } = useFileUrl({ fileId: blog.image?.id });

	return (
		<BlogCard
			blogImageLoading={isLoading}
			blog={blog}
			imageUrl={url as string}
		/>
	);
}

const BlogsGrid = ({ blogs }: Props) => {
	return (
		<div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
			{blogs?.data?.map((blog) => (
				<BlogItem key={blog.id} blog={blog} />
			))}
		</div>
	);
};

export default BlogsGrid;
