import {
	ErrorBoundary,
	ForbiddenError,
	FullScreenLoader,
	NotFoundPage,
	UnAuthorizedError,
} from '@esm-front/shared-ui';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v6';
import { lazy, Suspense, useMemo } from 'react';
import {
	createBrowserRouter,
	RouterProvider,
	ScrollRestoration,
} from 'react-router-dom';
import { useFetchUserInfo } from '../hooks/use-fetch-user-info';
import MainLayout from '../layout/main-layout';
import useUserStore from '../store/useUserDataStore';
import { createPermissionBasedRoutes } from './createRoutes';
import PermissionRoute from './permission-route';
import PrivateRoute from './private-route';

const Login = lazy(() => import('../pages/Auth/Login'));
const Forgot = lazy(() => import('../pages/Auth/Forgot'));
const ResetPassword = lazy(() => import('../pages/Auth/ResetPassword'));
const Verification = lazy(() => import('../pages/Auth/Verification'));
const Pricing = lazy(() => import('../pages/Pricing'));
const FormSubmitPage = lazy(
	() => import('../pages/DynamicFormPage/pages/FormSubmitPage'),
);

const MainLayoutWithSuspense = ({
	children,
}: {
	children: React.ReactNode;
}) => (
	<MainLayout>
		<Suspense fallback={<FullScreenLoader />}>
			<ErrorBoundary>{children}</ErrorBoundary>
			<ScrollRestoration />
		</Suspense>
	</MainLayout>
);

export default function App() {
	const { isLoading } = useFetchUserInfo();
	const { userData } = useUserStore();

	const accessibleRoutes = useMemo(
		() => createPermissionBasedRoutes(userData!),
		[userData],
	);

	const router = useMemo(() => {
		return createBrowserRouter([
			...accessibleRoutes.map((route) => ({
				path: route.path,
				element: (
					<PrivateRoute>
						<PermissionRoute permissions={route.permissions}>
							<MainLayoutWithSuspense>{route.element}</MainLayoutWithSuspense>
						</PermissionRoute>
					</PrivateRoute>
				),
				children: route.children,
			})),
			{
				path: '/submit/:formURL',
				element: (
					<ErrorBoundary>
						<FormSubmitPage />
					</ErrorBoundary>
				),
			},
			{
				path: '/pricing',
				element: (
					<ErrorBoundary>
						<Pricing />
					</ErrorBoundary>
				),
			},
			{ path: '/login', element: <Login /> },
			{ path: '/verify', element: <Verification /> },
			{ path: '/forgot-password', element: <Forgot /> },
			{ path: '/reset-password', element: <ResetPassword /> },
			{ path: '*', element: <NotFoundPage /> },
			{ path: '/unauthorized', element: <UnAuthorizedError /> },
			{ path: '/forbidden', element: <ForbiddenError /> },
		]);
	}, [userData]);

	if (isLoading && !userData) return <FullScreenLoader />;

	return (
		<NuqsAdapter>
			<RouterProvider router={router} />
		</NuqsAdapter>
	);
}
