'use client';
import {
	QueryClient,
	type QueryClientConfig,
	QueryClientProvider,
} from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { type ReactNode, useState } from 'react';

interface Props {
	options?: QueryClientConfig;
	children: ReactNode;
}

export default function ReactQueryProvider({
	children,
	options,
}: React.PropsWithChildren<Props>) {
	const [client] = useState(() => new QueryClient(options));

	return (
		<QueryClientProvider client={client}>
			{children}
			<ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
		</QueryClientProvider>
	);
}
