import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Suspense } from 'react';
import * as ReactDOM from 'react-dom/client';
import App from './config/app';
import './config/i18n';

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

root.render(
	<QueryClientProvider client={queryClient}>
		<Suspense fallback={null}>
			<App />
		</Suspense>
	</QueryClientProvider>,
);
