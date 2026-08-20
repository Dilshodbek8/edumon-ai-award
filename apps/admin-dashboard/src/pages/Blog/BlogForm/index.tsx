import { DynamicBreadcrumbs } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import BlogForm from './components/blog-form';

export default function BlogFormPage() {
	const { t } = useTranslation();
	const [id] = useQueryState('id', parseAsString);

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							link: '/blog',
							title: t("Bloglar ro'yhati"),
						},
						{
							link: window.location.pathname,
							title: t(id ? "Blogni o'zgartirish" : "Blog qo'shish"),
						},
					]}
				/>
			</div>

			<BlogForm />
		</>
	);
}
