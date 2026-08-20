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
import PermissionSection from './PermissionSection';
import PermissionGroup from './PermissionGroups';
import Permission from './Permissions';

const PermissionPage = () => {
	const [tab, setTab] = useQueryState('tab', parseAsString);
	const { t } = useTranslation();

	const permissionTabs = [
		{
			title: t("Ruxsatlar bo'limi"),
			value: 'sections',
			content: <PermissionSection />,
		},
		{
			title: t('Ruxsatlar guruhi'),
			value: 'groups',
			content: <PermissionGroup />,
		},
		{
			title: t('Ruxsatlar'),
			value: 'permissions',
			content: <Permission />,
		},
	];

	return (
		<Fragment>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Ruxsatlar'),
							link: '/permissions',
						},
					]}
				/>
			</div>
			<Wrapper>
				<Tabs
					onValueChange={(value) => setTab(value)}
					value={tab || 'sections'}
				>
					<TabsList className="flex items-start justify-start overflow-y-hidden responsive-mobile:overflow-x-auto md:w-max w-full">
						{permissionTabs.map((tab) => (
							<TabsTrigger key={tab.value} value={tab.value}>
								{tab.title}
							</TabsTrigger>
						))}
					</TabsList>
					{permissionTabs.map((tab) => (
						<TabsContent key={tab.value} value={tab.value}>
							{tab.content}
						</TabsContent>
					))}
				</Tabs>
			</Wrapper>
		</Fragment>
	);
};

export default PermissionPage;
