import { useAdministrationControllerGetOrganizationById } from '@esm-front/shared';
import {
	DynamicBreadcrumbs,
	EmptyPlaceholder,
	FullScreenLoader,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
	Wrapper,
} from '@esm-front/shared-ui';
import type { OrganizationType } from '@esm-front/shared/types';
import { Building2 } from 'lucide-react';
import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import { OrgDetailsBranch } from '../org-branch';
import OrgDetailsInfo from '../org-details-info';
import OrgSubscriptionPlans from '../org-subscription-plans';

const SingleOrganizationPage = () => {
	const [tab, setTab] = useQueryState('tab', parseAsString);
	const params = useParams<{ id: string }>();
	const { t } = useTranslation();

	const {
		data: singleOrganization,
		isLoading,
		error,
	} = useAdministrationControllerGetOrganizationById<OrganizationType>(
		params?.id!,
		{
			query: {
				enabled: !!params?.id,
			},
		},
	);

	if (isLoading) return <FullScreenLoader />;

	if (error) {
		return (
			<EmptyPlaceholder>
				<EmptyPlaceholder.Icon icon={<Building2 />} />
				<EmptyPlaceholder.Title>{t('Tashkilot topilmadi')}</EmptyPlaceholder.Title>
				<EmptyPlaceholder.Description>
					{t("Umumiy tashkilot ro'yhatilida bunday tashkilot mavjud emas")}
				</EmptyPlaceholder.Description>
				<EmptyPlaceholder.Btn onClick={() => window.history.back()}>
					{t('Tashkilot larga qaytish')}
				</EmptyPlaceholder.Btn>
			</EmptyPlaceholder>
		);
	}

	const organizationNavigationTabs = [
		{
			title: t('Tashkilot malumotlari'),
			value: 'organizationInfo',
			content: <OrgDetailsInfo organization={singleOrganization!} />,
		},
		{
			title: t('Tashkilot filiallari'),
			value: 'branches',
			content: <OrgDetailsBranch />,
		},
		{
			title: t('Tashkilot tariflari'),
			value: 'organizationSubscriptions',
			content: <OrgSubscriptionPlans />,
		},
	];

	return (
		<Fragment>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Tashkilotlar'),
							link: '/',
						},
						{
							title: singleOrganization?.name!,
							link: window.location.pathname,
						},
					]}
				/>
			</div>
			<Wrapper>
				<Tabs
					onValueChange={(value) => setTab(value)}
					value={tab || 'organizationInfo'}
				>
					<TabsList className="flex items-start justify-start overflow-y-hidden responsive-mobile:overflow-x-auto md:w-max w-full">
						{organizationNavigationTabs.map((tab) => (
							<TabsTrigger key={tab.value} value={tab.value}>
								{tab.title}
							</TabsTrigger>
						))}
					</TabsList>
					{organizationNavigationTabs.map((tab) => (
						<TabsContent key={tab.value} value={tab.value}>
							{tab.content}
						</TabsContent>
					))}
				</Tabs>
			</Wrapper>
		</Fragment>
	);
};

export default SingleOrganizationPage;
