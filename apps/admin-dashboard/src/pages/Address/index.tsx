import {
	DynamicBreadcrumbs,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
	Wrapper,
} from '@esm-front/shared-ui';
import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import Country from './Countries';
import City from './Cities';
import District from './Districts';

const AddressPage = () => {
	const [tab, setTab] = useQueryState('tab', parseAsString);
	const { t } = useTranslation();

	const addressTabs = [
		{
			title: t('Davlatlar'),
			value: 'countries',
			content: <Country />,
		},
		{
			title: t('Shaharlar'),
			value: 'cities',
			content: <City />,
		},
		{
			title: t('Tumanlar'),
			value: 'districts',
			content: <District />,
		},
	];

	return (
		<Fragment>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Manzillar'),
							link: '/address',
						},
					]}
				/>
			</div>
			<Wrapper>
				<Tabs
					onValueChange={(value) => setTab(value)}
					value={tab || 'countries'}
				>
					<TabsList className="flex items-start justify-start overflow-y-hidden responsive-mobile:overflow-x-auto md:w-max w-full">
						{addressTabs.map((tab) => (
							<TabsTrigger key={tab.value} value={tab.value}>
								{tab.title}
							</TabsTrigger>
						))}
					</TabsList>
					{addressTabs.map((tab) => (
						<TabsContent key={tab.value} value={tab.value}>
							{tab.content}
						</TabsContent>
					))}
				</Tabs>
			</Wrapper>
		</Fragment>
	);
};

export default AddressPage;
