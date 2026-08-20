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
import PlansList from './PlansList';
import PlanFeatures from './PlanFeatures';
import PlanUsageTypes from './PlanUsageTypes';

const PlansPage = () => {
	const [tab, setTab] = useQueryState('tab', parseAsString);
	const { t } = useTranslation();

	const plansTabs = [
		{
			title: t('Rejalar'),
			value: 'plans',
			content: <PlansList />,
		},
		{
			title: t('Tarif imkoniyatlari'),
			value: 'plan-features',
			content: <PlanFeatures />,
		},
		{
			title: t('Foydalanish turlari'),
			value: 'plan-usage-types',
			content: <PlanUsageTypes />,
		},
	];

	return (
		<Fragment>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t("Ta'rif Rejalar"),
							link: '/plans',
						},
					]}
				/>
			</div>
			<Wrapper>
				<Tabs
					onValueChange={(value) => setTab(value)}
					value={tab || 'plans'}
				>
					<TabsList className="flex items-start justify-start overflow-y-hidden responsive-mobile:overflow-x-auto md:w-max w-full">
						{plansTabs.map((tab) => (
							<TabsTrigger key={tab.value} value={tab.value}>
								{tab.title}
							</TabsTrigger>
						))}
					</TabsList>
					{plansTabs.map((tab) => (
						<TabsContent key={tab.value} value={tab.value}>
							{tab.content}
						</TabsContent>
					))}
				</Tabs>
			</Wrapper>
		</Fragment>
	);
};

export default PlansPage;
