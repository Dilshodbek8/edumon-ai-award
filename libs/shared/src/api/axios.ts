import axios from 'axios';
import {
	addRefreshToken,
	addTokenToAxios,
	getRefreshToken,
	removeAccessToken,
	removeRefreshToken,
} from '../utils/auth-methods';
import getLanguageHeader from '../utils/getLanguageHeader';

// Vite replaces the LITERAL AST node `import.meta.env.X` at transform time.
// Aliasing `import.meta` to a variable (`const m = import.meta; m.env.X`)
// defeats that replacement, leaving an undefined runtime read — which is why
// dev calls were hitting the production fallback URL.
// Webpack/Next replaces the literal `process.env.NEXT_PUBLIC_X` the same way.
// Keep both accesses literal here.
let viteBaseUrl: string | undefined;
try {
	viteBaseUrl = (
		import.meta as unknown as { env?: { VITE_BASE_URL?: string } }
	).env?.VITE_BASE_URL;
} catch {
	viteBaseUrl = undefined;
}

const nextBaseUrl: string | undefined =
	typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_BASE_URL : undefined;

const BASE_URL: string = viteBaseUrl || nextBaseUrl || 'https://edumon.uz';
export const apiClientInstance = axios.create({
	baseURL: `${BASE_URL}`,
});

apiClientInstance.interceptors.request.use((config) => {
	const token = localStorage.getItem('token');
	const language = getLanguageHeader();

	config.headers['Accept-Language'] = language;
	config.headers['Content-Language'] = language;

	if (token) {
		config.headers.Authorization = `Bearer ${token}`;
	}

	// Skip JSON transformation for FormData (file uploads)
	if (config.data && !(config.data instanceof FormData)) {
		config.data = JSON.parse(JSON.stringify(config.data));
	}

	// Remove Content-Type header for FormData to let browser set it with boundary
	if (config.data instanceof FormData) {
		delete config.headers['Content-Type'];
	}

	return config;
});

let isRefreshing = false;
let failedQueue: Array<{
	resolve: (token: string) => void;
	reject: (error: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
	for (const prom of failedQueue) {
		if (token) {
			prom.resolve(token);
		} else {
			prom.reject(error);
		}
	}
	failedQueue = [];
};

apiClientInstance.interceptors.response.use(undefined, async (error) => {
	const originalRequest = error.config;

	if (
		error.response?.status === 401 &&
		!originalRequest._retry
	) {
		const refreshToken = getRefreshToken();
		if (!refreshToken) {
			return Promise.reject(error);
		}

		if (isRefreshing) {
			return new Promise((resolve, reject) => {
				failedQueue.push({ resolve, reject });
			}).then((token) => {
				originalRequest.headers.Authorization = `Bearer ${token}`;
				return apiClientInstance(originalRequest);
			});
		}

		originalRequest._retry = true;
		isRefreshing = true;

		try {
			const { data } = await axios.post(`${BASE_URL}/auth/refresh-token`, {
				refresh_token: refreshToken,
			});

			addTokenToAxios(data.access_token);
			addRefreshToken(data.refresh_token);

			originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
			processQueue(null, data.access_token);

			return apiClientInstance(originalRequest);
		} catch (refreshError) {
			processQueue(refreshError, null);
			removeAccessToken();
			removeRefreshToken();
			window.location.href = '/auth/login';
			return Promise.reject(refreshError);
		} finally {
			isRefreshing = false;
		}
	}

	return Promise.reject(error);
});
