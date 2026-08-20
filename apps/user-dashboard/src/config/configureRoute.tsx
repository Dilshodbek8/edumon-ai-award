import { CombinedPermissions } from '@esm-front/shared/enum';
import type { AppRoutesProps } from '@esm-front/shared/types';
import { lazy } from 'react';
const StudentReports = lazy(
	() => import('../pages/Reports/views/student-reports'),
);
const Groups = lazy(() => import('../pages/Groups'));
const Students = lazy(() => import('../pages/Students'));
const Pricing = lazy(() => import('../pages/Pricing'));
const FinanceStats = lazy(() => import('../pages/Reports/views/finance-stats'));
const Schedules = lazy(() => import('../pages/Schedule'));
const Staff = lazy(() => import('../pages/Staff'));
const TestsFormPage = lazy(
	() => import('../pages/KnowledgeBase/Courses/pages/Tests/pages/TestsForm'),
);
const KnowledgeBase = lazy(() => import('../pages/KnowledgeBase'));
const KanbanDetails = lazy(() => import('../pages/Kanban/Board'));
const BuilderPage = lazy(
	() => import('../pages/DynamicFormPage/pages/Builder'),
);
const CheckOutPage = lazy(() => import('../pages/CheckoutPage'));
const CourseDetails = lazy(
	() => import('../pages/KnowledgeBase/Courses/pages/CourseDetails'),
);
const DashboardPage = lazy(() => import('../pages/Dashboard'));
const DynamicFormPage = lazy(() => import('../pages/DynamicFormPage'));
const DynamicFormDetails = lazy(
	() => import('../pages/DynamicFormPage/pages/FormDetails'),
);
const GroupSingle = lazy(() => import('../pages/Groups/pages/group-single'));
const GameSinglePage = lazy(
	() =>
		import(
			'../pages/Groups/pages/group-single/_tabs/vocabulary-live-games/pages/game-single'
		),
);
const Kanban = lazy(() => import('../pages/Kanban'));
const LeadBoard = lazy(() => import('../pages/LeadBoard'));
const MarketPage = lazy(() => import('../pages/Market'));
const ProfilePage = lazy(() => import('../pages/Profile'));
const ClientFeedback = lazy(() => import('../pages/ClientFeedback'));
const ClientFeedbackCreate = lazy(
	() => import('../pages/ClientFeedback/pages/create'),
);
const ClientFeedbackEdit = lazy(
	() => import('../pages/ClientFeedback/pages/edit'),
);
const ClientFeedbackView = lazy(
	() => import('../pages/ClientFeedback/pages/view'),
);
const CreateRolePage = lazy(
	() => import('../pages/Roles/pages/CreateRolePage'),
);
const VirtualRoles = lazy(() => import('../pages/Roles'));
const ScoringHomework = lazy(
	() =>
		import(
			'../pages/Groups/pages/group-single/_tabs/score-homeworks/pages/scoring-homework'
		),
);
const Settings = lazy(() => import('../pages/Settings'));
const Integrations = lazy(() => import('../pages/Integrations'));
const Salary = lazy(() => import('../pages/Salary'));
const LeadboardStats = lazy(
	() => import('../pages/Reports/views/leadboard-stats'),
);
const SalaryDetails = lazy(
	() => import('../pages/Salary/pages/salary-details'),
);
const CreateNewStaff = lazy(
	() => import('../pages/Staff/pages/create-new-staff'),
);
const StaffDetails = lazy(() => import('../pages/Staff/pages/staff-details'));
const StudentDetails = lazy(
	() => import('../pages/Students/pages/StudentDetails'),
);
const StudentCreatePage = lazy(
	() => import('../pages/Students/pages/StudentCreate'),
);
const SyllabusThemePage = lazy(
	() => import('../pages/KnowledgeBase/Courses/pages/SyllabusTheme'),
);
const CreateNewSyllabusTheme = lazy(
	() =>
		import(
			'../pages/KnowledgeBase/Courses/pages/SyllabusTheme/syllabus-theme-manage-form'
		),
);
const GroupForm = lazy(() => import('../pages/Groups/pages/create'));
const SmsTemplatesCreate = lazy(
	() => import('../pages/Settings/pages/ClientSms/views/CreateTemplates'),
);

// Routes with `permissions: []` are only visible to business owners — their
// backend permission keys will be added when the corresponding PermissionType
// entries are introduced in the Prisma enum.
export const pageRoutes: AppRoutesProps[] = [
	// Kanban
	{
		path: '/kanban',
		element: <Kanban />,
		permissions: [CombinedPermissions.READ_KANBAN_BOARD],
	},
	{
		path: '/kanban/:kanbanId',
		element: <KanbanDetails />,
		permissions: [CombinedPermissions.READ_KANBAN_BOARD],
	},

	// Dashboard
	{
		path: '/',
		element: <DashboardPage />,
		permissions: [CombinedPermissions.READ_DASHBOARD],
	},

	// Reports
	{
		path: '/leadboard-stats',
		element: <LeadboardStats />,
		permissions: [CombinedPermissions.READ_LEADBOARD_REPORTS],
	},
	{
		path: '/reports',
		element: <StudentReports />,
		permissions: [CombinedPermissions.READ_STUDENT_REPORTS],
		children: [
			{
				path: '/reports/student-reports',
				element: <StudentReports />,
				permissions: [CombinedPermissions.READ_STUDENT_REPORTS],
			},
		],
	},
	{
		path: '/finance-stats',
		element: <FinanceStats />,
		permissions: [CombinedPermissions.READ_FINANCE_REPORTS],
	},

	// Settings
	{
		path: '/settings',
		element: <Settings />,
		permissions: [CombinedPermissions.READ_GENERAL_SETTING],
	},
	{
		path: '/settings/pricing',
		element: <Pricing />,
		permissions: [CombinedPermissions.READ_SUBSCRIPTION],
	},
	{
		path: '/settings/client-sms/sms-templates/create',
		element: <SmsTemplatesCreate />,
		permissions: [],
	},

	// Profile
	{
		path: '/profile',
		element: <ProfilePage />,
		permissions: [],
	},

	// Client Feedback
	{
		path: '/client-feedback',
		element: <ClientFeedback />,
		permissions: [],
	},
	{
		path: '/client-feedback/create',
		element: <ClientFeedbackCreate />,
		permissions: [],
	},
	{
		path: '/client-feedback/:id/edit',
		element: <ClientFeedbackEdit />,
		permissions: [],
	},
	{
		path: '/client-feedback/:id',
		element: <ClientFeedbackView />,
		permissions: [],
	},

	// Leads
	{
		path: '/leads',
		element: <LeadBoard />,
		permissions: [CombinedPermissions.READ_LEAD_BOARD],
	},

	// Staff
	{
		path: '/staff',
		element: <Staff />,
		permissions: [CombinedPermissions.READ_STAFF],
	},
	{
		path: '/staff/:id',
		element: <StaffDetails />,
		permissions: [CombinedPermissions.READ_STAFF],
	},
	{
		path: '/staff/create',
		element: <CreateNewStaff />,
		permissions: [CombinedPermissions.CREATE_STAFF],
	},

	// Virtual Roles
	{
		path: '/roles',
		element: <VirtualRoles />,
		permissions: [CombinedPermissions.READ_ROLE_AND_PERMISSION],
	},
	{
		path: '/roles-create',
		element: <CreateRolePage />,
		permissions: [CombinedPermissions.READ_ROLE_AND_PERMISSION],
	},
	{
		path: '/roles/:id',
		element: <CreateRolePage />,
		permissions: [CombinedPermissions.READ_ROLE_AND_PERMISSION],
	},

	// Groups
	{
		path: '/groups',
		element: <Groups />,
		permissions: [CombinedPermissions.READ_GROUP],
	},
	{
		path: '/groups/:id',
		element: <GroupSingle />,
		permissions: [CombinedPermissions.READ_GROUP],
	},
	{
		path: '/groups/create',
		element: <GroupForm />,
		permissions: [CombinedPermissions.CREATE_GROUP],
	},
	{
		path: '/groups/scoring-homework/:id',
		element: <ScoringHomework />,
		permissions: [CombinedPermissions.READ_GROUP],
	},
	{
		path: '/games/:gameId',
		element: <GameSinglePage />,
		permissions: [CombinedPermissions.READ_GROUP],
	},

	// Dynamic Forms
	{
		path: '/dynamic-page-form',
		element: <DynamicFormPage />,
		permissions: [CombinedPermissions.READ_DYNAMIC_FORM],
	},
	{
		path: '/dynamic-page-form/forms/:id',
		element: <DynamicFormDetails />,
		permissions: [CombinedPermissions.READ_DYNAMIC_FORM],
	},
	{
		element: <BuilderPage />,
		path: '/dynamic-page-form/builder/:id',
		permissions: [CombinedPermissions.READ_DYNAMIC_FORM],
	},

	// Students
	{
		path: '/students',
		element: <Students />,
		permissions: [CombinedPermissions.READ_STUDENT],
	},
	{
		path: '/students/:id',
		element: <StudentDetails />,
		permissions: [CombinedPermissions.READ_STUDENT],
	},
	{
		path: '/students-create',
		element: <StudentCreatePage />,
		permissions: [CombinedPermissions.CREATE_STUDENT],
	},

	// Learning Hub
	{
		path: '/learning-hub',
		element: <KnowledgeBase />,
		permissions: [CombinedPermissions.READ_COURSE],
	},
	{
		path: '/learning-hub/courses/:id',
		element: <CourseDetails />,
		permissions: [CombinedPermissions.READ_COURSE],
	},
	{
		path: '/learning-hub/courses/syllabus-theme/:id',
		element: <SyllabusThemePage />,
		permissions: [CombinedPermissions.READ_COURSE],
	},
	{
		path: '/learning-hub/courses/syllabus-theme-create',
		element: <CreateNewSyllabusTheme />,
		permissions: [],
	},
	{
		path: '/learning-hub/tests/create',
		element: <TestsFormPage />,
		permissions: [],
	},

	// Market
	{
		path: '/market',
		element: <MarketPage />,
		permissions: [CombinedPermissions.READ_MARKET_PRODUCT],
	},

	// Cash Desk
	{
		path: '/check-out',
		element: <CheckOutPage />,
		permissions: [CombinedPermissions.READ_CASH_DESK],
	},

	// Integrations
	{
		path: '/integrations',
		element: <Integrations />,
		permissions: [CombinedPermissions.READ_INTEGRATIONS],
	},

	// Salary
	{
		path: '/salary',
		element: <Salary />,
		permissions: [CombinedPermissions.READ_SALARY],
	},
	{
		path: '/salary/:id',
		element: <SalaryDetails />,
		permissions: [CombinedPermissions.READ_SALARY],
	},

	// Schedule
	{
		path: '/schedule',
		element: <Schedules />,
		permissions: [CombinedPermissions.READ_SCHEDULE],
	},
];
