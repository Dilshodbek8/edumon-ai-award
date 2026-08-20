import { useDocumentationControllerGetMenuHierarchy } from '@esm-front/shared';
import { Button, FullScreenLoader } from '@esm-front/shared-ui';
import type { IDocumentationMenuHierarchy } from '@esm-front/shared/types';
import { RotateCw, Unplug } from 'lucide-react';
import { lazy, Suspense, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import DocsLayout from '../components/layout';
import { documentationMockData } from '../mocks/documentation-mocks';
import useDocsMenuStore from '../store/documentation-store';

const Introduction = lazy(() => import('../pages/[id]/introduction'));

const findFirstClickableMenu = (
	menuData: IDocumentationMenuHierarchy[],
): IDocumentationMenuHierarchy | null => {
	for (const node of menuData) {
		if (node.type === 'MENU') return node;
		if (node.children?.length) {
			const found = findFirstClickableMenu(node.children);
			if (found) return found;
		}
	}
	return null;
};

/**
 * The page is the scroller now, so a route change has to reset it — otherwise
 * following a link from halfway down one page opens the next one already
 * scrolled past its title. A hash is honoured instead, once the content of the
 * new page has had a frame to render.
 */
function useScrollToTopOnNavigate() {
	const { pathname, hash } = useLocation();

	useEffect(() => {
		if (hash) {
			const id = decodeURIComponent(hash.slice(1));
			const frame = requestAnimationFrame(() => {
				document.getElementById(id)?.scrollIntoView({ block: 'start' });
			});
			return () => cancelAnimationFrame(frame);
		}

		window.scrollTo({ top: 0, behavior: 'auto' });
	}, [pathname, hash]);
}

function ConnectionError({ onRetry }: { onRetry: () => void }) {
	const { t } = useTranslation();

	return (
		<div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
			<Unplug className="h-8 w-8 text-muted-foreground" />
			<h1 className="text-lg font-semibold">{t('Hujjatlar yuklanmadi')}</h1>
			<p className="max-w-sm text-sm text-muted-foreground">
				{t(
					'Hujjatlar serveriga ulanib bo`lmadi. Internet aloqasini tekshirib, qayta urinib ko`ring.',
				)}
			</p>
			<Button variant="outline" size="sm" onClick={onRetry} className="mt-1">
				<RotateCw className="mr-2 h-3.5 w-3.5" />
				{t('Qayta urinib ko`rish')}
			</Button>
		</div>
	);
}

function App() {
	const docsStore = useDocsMenuStore();
	const navigate = useNavigate();
	const location = useLocation();

	useScrollToTopOnNavigate();

	const {
		data: menuHierarchy,
		isLoading,
		refetch,
	} = useDocumentationControllerGetMenuHierarchy<
		Array<IDocumentationMenuHierarchy>
	>({
		query: {
			queryKey: ['menu-hierarchy'],
		},
	});

	// Mock content is a local-development convenience, not a production
	// fallback: shipping placeholder pages to a reader who asked a real question
	// is worse than telling them the docs are unreachable. Previously any API
	// error threw straight past the shell into the global ErrorBoundary, so a
	// single failed request replaced the whole site with a stack-trace page.
	const menuData = useMemo(() => {
		if (isLoading) return [];
		if (menuHierarchy?.length) return menuHierarchy;
		return import.meta.env.DEV ? documentationMockData : [];
	}, [menuHierarchy, isLoading]);

	const useStaticMock = useMemo(() => !menuHierarchy?.length, [menuHierarchy]);

	// setting menu hierarchy and navigation
	useEffect(() => {
		if (isLoading || !menuData.length) return;

		if (menuData !== docsStore.menuHierarchy) {
			docsStore.setMenuHierarchy(menuData);
		}

		if (location.pathname === '/') {
			const target = findFirstClickableMenu(menuData);
			if (target?.slug) {
				navigate(`/${target.slug}`, { replace: true });
			}
		}
	}, [menuData, location.pathname, navigate, docsStore, isLoading]);

	if (isLoading) {
		return <FullScreenLoader />;
	}

	// Nothing to show: either the request failed or the API returned no menus.
	// In development this is unreachable — the mock tree stands in.
	if (!menuData.length) {
		return <ConnectionError onRetry={() => refetch()} />;
	}

	return (
		<DocsLayout>
			<Suspense fallback={<FullScreenLoader />}>
				<Routes>
					<Route
						path="/:id/*"
						element={<Introduction useStaticMock={useStaticMock} />}
					/>
					<Route path="/" element={<Introduction useStaticMock={useStaticMock} />} />
				</Routes>
			</Suspense>
		</DocsLayout>
	);
}

export default App;
