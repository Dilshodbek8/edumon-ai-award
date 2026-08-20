import { EmptyPlaceholder } from '@esm-front/shared-ui';
import { Rss } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const BlogsNotFound = () => {
	const { t } = useTranslation();
	return (
		<EmptyPlaceholder className="w-full border-none shadow-none">
			<EmptyPlaceholder.Icon icon={<Rss />} />
			<EmptyPlaceholder.Title>
				{t("Blog maqolalar ro'yhati topilmadi")}
			</EmptyPlaceholder.Title>
			<EmptyPlaceholder.Description>
				{t('Hali hech qanday maqolaga qoʻshilmagan')}
			</EmptyPlaceholder.Description>
		</EmptyPlaceholder>
	);
};

export default BlogsNotFound;
