import { GlobalProvider } from '@esm-front/shared-ui';
import { QueryClient } from '@tanstack/react-query';
import { createRoot } from 'react-dom/client';
import App from './app/app';
import './config/i18n';
import './globals.css';
export const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			refetchOnWindowFocus: false,
			retry: false,
		},
	},
});

const root = createRoot(document.getElementById('root') as HTMLElement);

root.render(
	<GlobalProvider queryClient={queryClient}>
		<App />
	</GlobalProvider>,
);
