import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';

type QueryParamsType = Record<string, string>;

const useRouteQuery = () => {
	const router = useRouter();
	const pathname = usePathname();
	const searchParams = useSearchParams();

	const urlParams = useMemo(
		() => new URLSearchParams(searchParams.toString()),
		[searchParams],
	);

	const queryParams: QueryParamsType = useMemo(
		() => Object.fromEntries(urlParams.entries()),
		[urlParams],
	);

	const stringify = useCallback(
		(obj: Record<string, string | number>, params?: string | string[][]) => {
			const searchParams = new URLSearchParams(params);
			Object.entries(obj).forEach(([key, value]) => {
				searchParams.set(key, String(value));
			});
			return searchParams.toString();
		},
		[],
	);

	const addQueryParams = useCallback(
		(params: Record<string, string | number | undefined> = {}) => {
			const currentParams = new URLSearchParams(searchParams.toString());
			Object.entries(params).forEach(([key, value]) => {
				if (value !== undefined) {
					currentParams.set(key, String(value));
				} else {
					currentParams.delete(key);
				}
			});
			const queryString = currentParams.toString();
			router.push(queryString ? `${pathname}?${queryString}` : pathname);
		},
		[pathname, searchParams, router],
	);

	const mergeQueryParams = useCallback(
		(
			params: Record<string, string | number | undefined> = {},
			replace = false,
		) => {
			const newParams = new URLSearchParams(urlParams);
			Object.entries(params).forEach(([key, value]) => {
				newParams.set(key, String(value));
			});
			router[replace ? 'replace' : 'push'](`${pathname}?${newParams.toString()}`);
		},
		[urlParams, pathname, router],
	);

	const removeQueryParam = useCallback(
		(...keys: string[]) => {
			const newParams = new URLSearchParams(urlParams);
			for (const key of keys) {
				newParams.delete(key);
			}
			router.push(`${pathname}?${newParams.toString()}`);
		},
		[urlParams, pathname, router],
	);

	const setQueryParams = useCallback(
		(query: string | undefined) => {
			if (!query) return;
			const newParams = new URLSearchParams(`search=${query}`);
			router.push(`${pathname}?${newParams.toString()}`);
		},
		[pathname, router],
	);

	return {
		queryParams,
		addQueryParams,
		mergeQueryParams,
		stringify,
		location: { pathname, search: searchParams.toString() },
		setQueryParams,
		removeQueryParam,
	};
};

export { useRouteQuery };
