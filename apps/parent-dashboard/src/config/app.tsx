import { Suspense, lazy, type ReactNode } from 'react';
import {
	createBrowserRouter,
	RouterProvider,
	ScrollRestoration,
} from 'react-router-dom';
import { ErrorBoundary } from '../components/ui/error-boundary';
import { MainLayout } from '../layout/main-layout';
import { AppProvider } from '../store/app-store';
import { PrivateRoute } from './private-route';

const Login = lazy(() => import('../pages/login'));
const ForgotPassword = lazy(() => import('../pages/forgot-password'));
const VerifyCode = lazy(() => import('../pages/verify-code'));
const ResetPassword = lazy(() => import('../pages/reset-password'));
const Overview = lazy(() => import('../pages/overview'));
const Schedule = lazy(() => import('../pages/schedule'));
const Progress = lazy(() => import('../pages/progress'));
const Homework = lazy(() => import('../pages/homework'));
const Finance = lazy(() => import('../pages/finance'));
const Notifications = lazy(() => import('../pages/notifications'));
const Profile = lazy(() => import('../pages/profile'));

function PageFallback() {
	return (
		<div className="grid min-h-[40vh] place-items-center">
			<div className="mono text-xs text-muted">Loading…</div>
		</div>
	);
}

function Shell({ children }: { children: ReactNode }) {
	return (
		<PrivateRoute>
			<MainLayout>
				<ErrorBoundary>
					<Suspense fallback={<PageFallback />}>{children}</Suspense>
				</ErrorBoundary>
				<ScrollRestoration />
			</MainLayout>
		</PrivateRoute>
	);
}

const router = createBrowserRouter([
	{
		path: '/login',
		element: (
			<ErrorBoundary>
				<Suspense fallback={<PageFallback />}>
					<Login />
				</Suspense>
			</ErrorBoundary>
		),
	},
	{
		path: '/forgot-password',
		element: (
			<ErrorBoundary>
				<Suspense fallback={<PageFallback />}>
					<ForgotPassword />
				</Suspense>
			</ErrorBoundary>
		),
	},
	{
		path: '/verify',
		element: (
			<ErrorBoundary>
				<Suspense fallback={<PageFallback />}>
					<VerifyCode />
				</Suspense>
			</ErrorBoundary>
		),
	},
	{
		path: '/reset-password',
		element: (
			<ErrorBoundary>
				<Suspense fallback={<PageFallback />}>
					<ResetPassword />
				</Suspense>
			</ErrorBoundary>
		),
	},
	{
		path: '/',
		element: (
			<Shell>
				<Overview />
			</Shell>
		),
	},
	{
		path: '/schedule',
		element: (
			<Shell>
				<Schedule />
			</Shell>
		),
	},
	{
		path: '/progress',
		element: (
			<Shell>
				<Progress />
			</Shell>
		),
	},
	{
		path: '/homework',
		element: (
			<Shell>
				<Homework />
			</Shell>
		),
	},
	{
		path: '/finance',
		element: (
			<Shell>
				<Finance />
			</Shell>
		),
	},
	{
		path: '/notifications',
		element: (
			<Shell>
				<Notifications />
			</Shell>
		),
	},
	{
		path: '/profile',
		element: (
			<Shell>
				<Profile />
			</Shell>
		),
	},
	{
		path: '*',
		element: (
			<div className="grid min-h-screen place-items-center p-6 text-center">
				<div>
					<div className="mono text-xs text-muted">404</div>
					<div className="mt-2 text-2xl font-light text-ink">Page not found</div>
					<a href="/" className="btn-primary mt-6">
						Back to overview
					</a>
				</div>
			</div>
		),
	},
]);

export default function App() {
	return (
		<AppProvider>
			<RouterProvider router={router} />
		</AppProvider>
	);
}
