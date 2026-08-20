import {
	useAdministrationControllerGetOrganizationById,
	useOrganizationControllerGetSingleBranch,
} from '@esm-front/shared';
import {
	DynamicBreadcrumbs,
	FullScreenLoader,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
	Wrapper,
} from '@esm-front/shared-ui';
import type { OrganizationType, TBranch } from '@esm-front/shared/types';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import BranchInfo from './branch-sections/branch-info';
import { OrgBranchEmployees } from './branch-sections/employees';
import { BranchGroups } from './branch-sections/groups';
import { OrgBranchStudents } from './branch-sections/students';
export default function OrgBranchDetailsPage() {
	const { t } = useTranslation();
	const [activeBranchContent, setActiveBranchContent] = useQueryState('activeBranchContent', parseAsString);
	const params = useParams<{ id: string; branchId: string }>();

	const { data, isLoading } =
		useAdministrationControllerGetOrganizationById<OrganizationType>(
			params?.id!,
			{
				query: {
					queryKey: ['organization', params?.id],
				},
			},
		);

	const { data: branch, isLoading: branchLoading } =
		useOrganizationControllerGetSingleBranch<TBranch>(params?.branchId!, {
			query: {
				queryKey: ['organization/branch', params?.branchId],
			},
		});

	if (isLoading || branchLoading) return <FullScreenLoader />;

	const branchNavigationTabs = [
		{
			title: t("Filial ma'lumotlari"),
			value: 'branchInfo',
			content: <BranchInfo branch={branch!} />,
		},
		{
			title: t('Talabalar'),
			value: 'branchStudent',
			content: <OrgBranchStudents />,
		},
		{
			title: t('Guruhlari'),
			value: 'branchGroups',
			content: <BranchGroups />,
		},
		{
			title: t('Xodimlari'),
			value: 'branchStaff',
			content: <OrgBranchEmployees />,
		},
	];

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					limitSubItems={2}
					items={[
						{
							title: t('Tashkilotlar'),
							link: '/organizations',
							subItems: [
								{
									title: data?.name!,
									link: `/organizations/${params?.id}`,
								},
								{
									title: t('Tashkilot filiallari'),
									link: `/organizations/${params?.id}?tab=branches`,
								},
								{
									title: t('Tashkilot obunalari'),
									link: `/organizations/${params?.id}?tab=organizationSubscriptions`,
								},
							],
						},
						{
							title: branch?.name!,
							link: window.location.pathname,
						},
					]}
				/>
			</div>
			<Wrapper>
				<Tabs
					onValueChange={(value) => setActiveBranchContent(value)}
					value={activeBranchContent || 'branchInfo'}
				>
					<TabsList className="flex items-start justify-start overflow-y-hidden responsive-mobile:overflow-x-auto md:w-max w-full">
						{branchNavigationTabs?.map((tab) => (
							<TabsTrigger value={tab.value} key={tab.value}>
								{tab.title}
							</TabsTrigger>
						))}
					</TabsList>
					{branchNavigationTabs?.map((tab) => (
						<TabsContent key={tab.value} value={tab.value}>
							{tab.content}
						</TabsContent>
					))}
				</Tabs>
			</Wrapper>
		</>
	);
}
