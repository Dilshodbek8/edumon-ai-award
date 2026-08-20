import {
	ErrorBoundary,
	FullScreenLoader,
	NotFoundPage,
} from '@esm-front/shared-ui';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v6';
import { type FC, Suspense, lazy, useMemo } from 'react';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import type { Route } from '../config/configureRoute';
import MainLayout from '../layout/main-layout';
import { PrivateRoute } from './PrivateRoute';

const Login = lazy(() => import('../pages/Auth/Login'));

interface AppRouterProps {
	routes: Route[];
}

const AppRouter: FC<AppRouterProps> = ({ routes }) => {
	const router = useMemo(() => {
		return createBrowserRouter([
			...routes.map((route) => ({
				path: route.path,
				element: (
					<PrivateRoute>
						<MainLayout>
							<ErrorBoundary>
								<Suspense fallback={<FullScreenLoader />}>{route.element}</Suspense>
							</ErrorBoundary>
						</MainLayout>
					</PrivateRoute>
				),
				children: route.children,
			})),
			{ path: '/login', element: <Login /> },
			{ path: '*', element: <NotFoundPage /> },
		]);
	}, [routes]);

	return (
		<NuqsAdapter>
			<RouterProvider router={router} />
		</NuqsAdapter>
	);
};

export default AppRouter;
