import { TOOLTIP_DURATION } from '@esm-front/shared/variables';
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import type { FC, ReactNode } from 'react';
import 'react-toastify/dist/ReactToastify.css';
import { TooltipProvider } from '../ui';
import { ConfirmProvider } from '../ui/confirm-modal';
import { Toaster } from '../ui/toaster';

interface Props {
	readonly children: ReactNode;
	readonly queryClient: QueryClient;
}

export const GlobalProvider: FC<Props> = ({ children, queryClient }) => {
	if (!queryClient) {
		throw new Error('GlobalProvider requires a queryClient');
	}

	if (!children) {
		return null;
	}

	return (
		<TooltipProvider delayDuration={TOOLTIP_DURATION}>
			<QueryClientProvider client={queryClient}>
				<ConfirmProvider>{children}</ConfirmProvider>
				<Toaster />
				<ReactQueryDevtools
					buttonPosition="bottom-right"
					client={queryClient}
					initialIsOpen={false}
				/>
			</QueryClientProvider>
		</TooltipProvider>
	);
};
