import { useAdministrationControllerGetSingleUser } from '@esm-front/shared';
import {
	DynamicBreadcrumbs,
	FullScreenLoader,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
	Wrapper,
} from '@esm-front/shared-ui';
import type { AdminUsersType } from '@esm-front/shared/types';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import { AssignVirtualRole } from '../../_components/assign-virtual-role';
import UserEduCentres from '../user-edu-centres';
import UserInfo from '../user-info';
import UserParentInfo from '../user-parent-info';
import UserRoles from '../user-roles';
import UserOrganizations from '../user-working-orgs';

export default function UserDetails() {
	const { id } = useParams<{ id: string }>();
	const { t } = useTranslation();
	const { data: user, isLoading } =
		useAdministrationControllerGetSingleUser<AdminUsersType>(id as string, {
			query: {
				enabled: !!id,
			},
		});
	const [userTabContent, setUserTabContent] = useQueryState(
		'user_tab_content',
		parseAsString,
	);

	const tabs = [
		{
			title: t("Ma'lumotlari"),
			value: 'userInfo',
			content: <UserInfo user={user!} />,
		},
		{
			title: t('Rollari'),
			value: 'userRoles',
			content: <UserRoles user={user!} />,
		},
		{
			title: t('Ish joylari'),
			value: 'userOrganizations',
			content: <UserOrganizations user={user!} />,
		},
		{
			title: t("Qarimdoshlik ma'lumotlari"),
			value: 'UserParentInfo',
			content: <UserParentInfo user={user!} />,
		},
		{
			title: t("O'quv markazlari"),
			value: 'UserEduCentres',
			content: <UserEduCentres user={user!} />,
		},
	];

	if (isLoading) {
		return <FullScreenLoader />;
	}

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Foydalanuvchilar'),
							link: '/users',
						},
						{
							title: `${user?.first_name} ${user?.last_name}`,
							link: window.location.pathname,
							itemOptions: {
								className: 'max-w-xl',
							},
						},
					]}
				/>
			</div>
			<Wrapper>
				<div className="flex flex-col gap-5">
					<div className="flex flex-wrap items-center justify-between gap-3">
						<h1 className="font-medium md:text-xl text-lg">
							{user?.first_name} {user?.last_name}
						</h1>
						{user ? <AssignVirtualRole user={user} /> : null}
					</div>
					<Tabs
						onValueChange={(value) => setUserTabContent(value)}
						value={userTabContent || 'userRoles'}
					>
						<TabsList className="flex items-start justify-start overflow-y-hidden responsive-mobile:overflow-x-auto md:w-max w-full">
							{tabs?.map((tab) => (
								<TabsTrigger key={tab.value} value={tab.value}>
									{tab.title}
								</TabsTrigger>
							))}
						</TabsList>
						{tabs.map((tab) => (
							<TabsContent key={tab.value} value={tab.value}>
								{tab.content}
							</TabsContent>
						))}
					</Tabs>
				</div>
			</Wrapper>
		</>
	);
}
