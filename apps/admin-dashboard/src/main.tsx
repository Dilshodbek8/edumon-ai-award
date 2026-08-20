import { StrictMode, Suspense } from 'react';
import * as ReactDOM from 'react-dom/client';
import App from './config/app';
import './styles/globals.css';

import { FullScreenLoader, GlobalProvider } from '@esm-front/shared-ui';
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			refetchOnWindowFocus: false,
			retry: false,
		},
	},
});

const root = ReactDOM.createRoot(
	document?.getElementById('root') as HTMLElement,
);

root.render(
	<StrictMode>
		<GlobalProvider queryClient={queryClient}>
			<Suspense fallback={<FullScreenLoader />}>
				<App />
			</Suspense>
		</GlobalProvider>
	</StrictMode>,
);
