import { getEnvironmentVariable } from '../utils/utilities';
import openSocket, { type Socket } from 'socket.io-client';

const baseURL = getEnvironmentVariable('SOCKET_URL');

const isBrowser = typeof window !== 'undefined';

// On the server (Next.js SSR for main-landing), do not open the socket —
// `localStorage` does not exist and the connection attempt would crash
// the SSR render. Browser-only consumers (Vite SPAs, client components)
// see a real, connected socket.
const socket: Socket = isBrowser
	? openSocket(baseURL, {
			reconnectionDelayMax: 10000,
			transports: ['websocket'],
			auth: (cb) => {
				cb({ token: localStorage.getItem('token') || '' });
			},
		})
	: (new Proxy(
			{},
			{
				get() {
					return () => undefined;
				},
			},
		) as Socket);

export { socket };
