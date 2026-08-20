import { UserAccessLevelEnum } from '@esm-front/shared/enum';
import { type ReactNode, lazy } from 'react';
const DocumentationContentForm = lazy(
	() =>
		import(
			'../pages/Documentation/documentation-content/documentation-content-form'
		),
);
const UserDetails = lazy(() => import('../pages/Users/pages/user-details'));
const Documentation = lazy(() => import('../pages/Documentation'));
const Users = lazy(() => import('../pages/Users'));
const ProfilePage = lazy(() => import('../pages/Profile'));
const AddressPage = lazy(() => import('../pages/Address'));
const Blog = lazy(() => import('../pages/Blog'));
const BlogForm = lazy(() => import('../pages/Blog/BlogForm'));
const Organization = lazy(() => import('../pages/Organizations'));
const VirtualRolesActions = lazy(() => import('../pages/RoleActions'));
const RolesPage = lazy(() => import('../pages/Roles'));
const SettingsPage = lazy(() => import('../pages/Settings'));
const OrgBranchDetailsPage = lazy(
	() => import('../pages/Organizations/pages/org-branch-details'),
);
const RequestDemoPage = lazy(() => import('../pages/RequestDemo'));
const OrganizationDetailPage = lazy(
	() => import('../pages/Organizations/pages/organization-details'),
);
const PermissionPage = lazy(() => import('../pages/Permission'));
const PlansPage = lazy(() => import('../pages/Plans'));
const PlansFormPage = lazy(() => import('../pages/Plans/PlansForm'));
const CreateTemplates = lazy(
	() => import('../pages/Settings/tabs/SmsTemplates/CreateTemplates'),
);
const VocabularyCards = lazy(() => import('../pages/VocabularyCards'));
const VocabularyCardCreate = lazy(
	() => import('../pages/VocabularyCards/pages/VocabularyCardCreate'),
);
const Tests = lazy(() => import('../pages/Tests'));
const TestsForm = lazy(() => import('../pages/Tests/pages/TestsForm'));
const Resources = lazy(() => import('../pages/Resources'));
const ClientFeedback = lazy(() => import('../pages/ClientFeedback'));
const ClientFeedbackDetails = lazy(
	() => import('../pages/ClientFeedback/pages/feedback-details'),
);
const AiDashboard = lazy(() => import('../pages/AiDashboard'));

export interface Route {
	path: string;
	element: ReactNode;
	roles: string[];
	children?: Route[];
}

export const applicationRoutes: Route[] = [
	{
		path: '/',
		element: <Organization />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/documentation',
		element: <Documentation />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/documentation-content/form',
		element: <DocumentationContentForm />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/organizations',
		element: <Organization />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/settings/sms-templates/create',
		element: <CreateTemplates />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/organizations/:id',
		element: <OrganizationDetailPage />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/organizations/:id/branch/:branchId',
		element: <OrgBranchDetailsPage />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/address',
		element: <AddressPage />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/users',
		element: <Users />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/plans',
		element: <PlansPage />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/plans/create',
		element: <PlansFormPage />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/users/:id',
		element: <UserDetails />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/permissions',
		element: <PermissionPage />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},

	{
		path: '/profile',
		element: <ProfilePage />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/request-demo',
		element: <RequestDemoPage />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/settings',
		element: <SettingsPage />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},

	{
		path: '/roles',
		element: <RolesPage />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/roles-create',
		element: <VirtualRolesActions />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},

	{
		path: '/roles/:id',
		element: <VirtualRolesActions />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/blog',
		element: <Blog />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/blog/create',
		element: <BlogForm />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/vocabulary-cards',
		element: <VocabularyCards />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/vocabulary-cards/create',
		element: <VocabularyCardCreate />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/tests',
		element: <Tests />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/tests/create',
		element: <TestsForm />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/resources',
		element: <Resources />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/client-feedback',
		element: <ClientFeedback />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/client-feedback/:id',
		element: <ClientFeedbackDetails />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
	{
		path: '/ai-dashboard',
		element: <AiDashboard />,
		roles: [UserAccessLevelEnum.SUPER_ADMIN],
	},
];
