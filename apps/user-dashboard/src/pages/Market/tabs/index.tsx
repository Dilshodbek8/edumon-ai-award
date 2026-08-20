import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { parseAsString, useQueryState } from 'nuqs';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@esm-front/shared-ui';

import Products from './Products';
import Requests from './Requests';

const tabComponents = {
	products: Products,
	requests: Requests,
} as const;

export const MarketTabs = () => {
	const { t } = useTranslation();
	const [activeContent, setActiveContent] = useQueryState(
		'activeContent',
		parseAsString,
	);

	useEffect(() => {
		if (!activeContent) {
			setActiveContent('products');
		}
	}, [activeContent]);

	const tabItems = [
		{ value: 'products', label: t('Mahsulotlar') },
		{ value: 'requests', label: t("So'rovlar") },
	];

	return (
		<Tabs
			value={activeContent || 'products'}
			onValueChange={(value) => setActiveContent(value)}
		>
			<TabsList className="flex items-start justify-start overflow-y-hidden responsive-mobile:overflow-x-auto md:w-max w-full">
				{tabItems.map(({ value, label }) => (
					<TabsTrigger key={value} value={value}>
						{label}
					</TabsTrigger>
				))}
			</TabsList>

			{tabItems.map(({ value }) => {
				const Component = tabComponents[value as keyof typeof tabComponents];
				return (
					<TabsContent key={value} value={value}>
						<Component />
					</TabsContent>
				);
			})}
		</Tabs>
	);
};
