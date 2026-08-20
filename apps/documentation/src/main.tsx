import { ErrorBoundary, GlobalProvider } from '@esm-front/shared-ui';
import { QueryClient } from '@tanstack/react-query';
import { StrictMode } from 'react';
import * as ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './app';
import './config/i18n';

const root = ReactDOM.createRoot(
	document.getElementById('root') as HTMLElement,
);

export const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			refetchOnWindowFocus: false,
			retry: false,
		},
	},
});

root.render(
	<StrictMode>
		<ErrorBoundary>
			<GlobalProvider queryClient={queryClient}>
				<BrowserRouter>
					<App />
				</BrowserRouter>
			</GlobalProvider>
		</ErrorBoundary>
	</StrictMode>,
);
