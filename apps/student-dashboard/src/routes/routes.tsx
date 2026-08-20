import { NotFoundPage } from '@esm-front/shared-ui';
import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import HomeworkLayout from '../layout/homework-layout';
import MainLayout from '../layout/main-layout';
import ProtectedRoute from './protected-route';
import { routePaths } from './route-paths';
const LazyDashboard = lazy(() => import('../pages/Dashboard'));
const LazyGroupHomework = lazy(
	() => import('../pages/GroupDetails/pages/GroupHomeworks'),
);
const LazyProfilePage = lazy(() => import('../pages/Profile'));
const LazyMarketPage = lazy(() => import('../pages/Market'));
const LazyMessagesPage = lazy(() => import('../pages/Messages'));
const LazyStudentGroups = lazy(() => import('../pages/Groups'));
const LazyStudentGroupDetails = lazy(() => import('../pages/GroupDetails'));
const LazyStudentSchedule = lazy(() => import('../pages/Schedule'));
const LazySignIn = lazy(() => import('../pages/Auth/SignIn'));
const LazyResources = lazy(() => import('../pages/Resources'));
const LazyVerification = lazy(() => import('../pages/Auth/Verification'));
const LazyForgotPassword = lazy(() => import('../pages/Auth/Forgot'));
const LazyResetPassword = lazy(() => import('../pages/Auth/ResetPassword'));
const LazyVocabulary = lazy(() => import('../pages/Vocabulary'));
const LazyVocabularyCourse = lazy(
	() => import('../pages/Vocabulary/course-page'),
);
const LazyJoinGame = lazy(() => import('../pages/JoinGame'));
const LazyPlayGame = lazy(() => import('../pages/PlayGame'));

export const routes = createBrowserRouter([
	{
		path: routePaths.index,
		element: <MainLayout />,
		children: [
			{
				element: <ProtectedRoute />,
				children: [
					{
						index: true,
						element: <LazyDashboard />,
					},
					{
						path: routePaths.profile,
						element: <LazyProfilePage />,
					},
					{
						path: routePaths.market,
						element: <LazyMarketPage />,
					},
					{
						path: routePaths.dashboard,
						element: <LazyDashboard />,
					},
					{
						path: routePaths.resources,
						element: <LazyResources />,
					},
					{
						path: routePaths.messages,
						element: <LazyMessagesPage />,
					},
					{
						element: <LazyStudentGroupDetails />,
						path: routePaths.studentGroupDetails,
					},
					{
						path: routePaths.groups,
						element: <LazyStudentGroups />,
					},
					{
						path: routePaths.schedule,
						element: <LazyStudentSchedule />,
					},
					{
						path: routePaths.vocabulary,
						element: <LazyVocabulary />,
					},
					{
						path: routePaths.vocabularyCourse,
						element: <LazyVocabularyCourse />,
					},
					{
						path: routePaths.joinGame,
						element: <LazyJoinGame />,
					},
					{
						path: routePaths.playGame,
						element: <LazyPlayGame />,
					},
				],
			},
		],
	},
	{
		path: routePaths.index,
		element: <HomeworkLayout />,
		children: [
			{
				path: routePaths.studentGroupHomework,
				element: <LazyGroupHomework />,
			},
		],
	},
	{
		path: routePaths.authSignIn,
		element: <LazySignIn />,
	},
	{
		path: routePaths.notFound,
		element: <NotFoundPage />,
	},
	{
		path: routePaths.authVerification,
		element: <LazyVerification />,
	},
	{
		path: routePaths.authForgotPassword,
		element: <LazyForgotPassword />,
	},
	{
		path: routePaths.authResetPassword,
		element: <LazyResetPassword />,
	},
]);
