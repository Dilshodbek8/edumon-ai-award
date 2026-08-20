import { parseAsString, useQueryState } from 'nuqs';
import { DynamicBreadcrumbs } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';

export const MarketBreadcrumb = () => {
	const [activeContent] = useQueryState('activeContent', parseAsString);
	const { t } = useTranslation();

	const breadcrumbMap: Record<string, { title: string; link: string }> = {
		products: {
			title: t('Mahsulotlar'),
			link: '/market?activeContent=products',
		},
		requests: {
			title: t("So'rovlar"),
			link: '/market?activeContent=requests',
		},
	};

	const defaultBreadcrumb = {
		title: t('Mahsulotlar'),
		link: '/market?activeContent=products',
	};
	const currentBreadcrumb = breadcrumbMap[activeContent!] || defaultBreadcrumb;

	return (
		<DynamicBreadcrumbs
			items={[{ title: t('Virtual bozor'), link: '/market' }, currentBreadcrumb]}
		/>
	);
};
