import type { AxiosError, AxiosRequestConfig } from 'axios';
import axios from 'axios';
import { apiClientInstance } from '../api/axios';

// Shallow `{ ...config, ...options }` would let `options.params` overwrite
// `config.params` (the URL query string built by Orval from the typed first
// argument). Merge `params` so callers can supplement the generated query
// (e.g. add page/take) without dropping params like branch_id.
// Headers are intentionally not merged here — the request interceptor in
// `apiClientInstance` owns Accept-Language / Content-Language / Authorization,
// and spreading axios's AxiosHeaders into a plain object loses class behavior.
export const customFetcherEsm = <T>(
	config: AxiosRequestConfig,
	options?: AxiosRequestConfig,
): Promise<T> => {
	const source = axios.CancelToken.source();
	const promise = apiClientInstance({
		...config,
		...options,
		params: { ...config.params, ...options?.params },
		cancelToken: source.token,
	})
		.then(({ data }) => data)
		.catch((err: AxiosError) => Promise.reject(err));

	return promise;
};
