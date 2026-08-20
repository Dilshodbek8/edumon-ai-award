import { useBlogControllerFindAll } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	Button,
	DataTable,
	DynamicBreadcrumbs,
	Form,
	Pagination,
	Wrapper,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { TBlog } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { AxiosError } from 'axios';
import { Newspaper } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import { BlogHeader } from './components/blog-header';
import BlogsRefiner from './components/blogs-refiner';
import { useBlogCols } from './hooks/use-blog-cols';
import blogsRefinerSchema, { type TBlogRefiner } from './schema';

export default function Blog() {
	const { t } = useTranslation();

	const { page, take } = usePagination();
	const navigate = useNavigate();
	const [fromDate, setFromDate] = useQueryState('from_date', parseAsString);
	const [toDate, setToDate] = useQueryState('to_date', parseAsString);

	const hasFilterParams = [fromDate, toDate].some(Boolean);

	const [refinerOpen, setRefinerOpen] = useState(hasFilterParams || false);

	const blogFindAllParams = {
		page,
		take,
		startDate: fromDate as string,
		endDate: toDate as string,
	};

	const { data, isLoading, error } = useBlogControllerFindAll<
		APIResponse<TBlog>
	>(blogFindAllParams, {
		query: {
			queryKey: ['blogs', blogFindAllParams],
		},
	});

	const form = useForm<TBlogRefiner>({
		resolver: zodResolver(blogsRefinerSchema(t)),
		mode: 'onChange',
		defaultValues: {
			date: {
				from_date: fromDate ? new Date(fromDate) : undefined,
				to_date: toDate ? new Date(toDate) : undefined,
			},
		},
	});

	function resetFilter() {
		form.reset();
		setFromDate(null);
		setToDate(null);
		setRefinerOpen(false);
	}

	const cols = useBlogCols();

	if (error instanceof AxiosError) {
		throw new Error(error.response?.data.message);
	}

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							link: window.location.pathname,
							title: t('Blog'),
						},
					]}
				/>
			</div>

			<Wrapper className="flex flex-col gap-2">
				<BlogHeader setRefinerOpen={setRefinerOpen} total={data?.meta?.total!} />

				<Form {...form}>
					{refinerOpen && <BlogsRefiner resetFilter={resetFilter} />}
				</Form>

				<DataTable
					columns={cols}
					data={data?.data || []}
					isLoading={isLoading}
					onRowClick={(row) => navigate(`/blog/create/?id=${row.id}`)}
					empty={{
						title: t("Blog maqolalar ro'yhati topilmadi"),
						subtitle: t('Yangi blog yaratish bilan boshlang'),
						icon: (
							<Button
								variant="outline"
								size="icon"
								className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
							>
								<Newspaper className="h-6 w-6" />
							</Button>
						),
					}}
				/>
				<Pagination
					isRowsAdjustable
					dataPerPage={['2', '10', '15', '50', '100']}
					total={data?.meta?.total || 0}
				/>
			</Wrapper>
		</>
	);
}
