import { Suspense } from 'react';
import * as ReactDOM from 'react-dom/client';
import App from './config/app';

import { FullScreenLoader, GlobalProvider } from '@esm-front/shared-ui';
import { QueryClient } from '@tanstack/react-query';
import './config/i18n';
import { SearchProvider } from './context/search-context';

export const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			refetchOnWindowFocus: false,
			retry: false,
		},
	},
});

const container = document.getElementById('root') as HTMLElement;
const root = ReactDOM.createRoot(container);

if (import.meta.env.DEV) {
	import('react-scan').then(({ scan }) => scan({ enabled: true }));
}

root.render(
	<GlobalProvider queryClient={queryClient}>
		<Suspense fallback={<FullScreenLoader />}>
			<SearchProvider>
				<App />
			</SearchProvider>
		</Suspense>
	</GlobalProvider>,
);
