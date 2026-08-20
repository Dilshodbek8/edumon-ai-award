import type { Decorator } from '@storybook/react';
import { QueryClient } from '@tanstack/react-query';
import { Suspense } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { GlobalProvider } from '../src/providers/global-provider';
import '../src/styles/globals.css';
import { FullScreenLoader } from '../src/ui/loader';

const queryClient = new QueryClient();

export const decorators: Decorator[] = [
	(Story) => {
		return (
			<GlobalProvider queryClient={queryClient}>
				<Suspense fallback={<FullScreenLoader />}>
					<BrowserRouter>
						<Story />
					</BrowserRouter>
				</Suspense>
			</GlobalProvider>
		);
	},
];
