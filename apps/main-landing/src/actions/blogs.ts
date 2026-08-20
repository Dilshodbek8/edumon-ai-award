'use server';

import type { APIResponse } from '@esm-front/shared/types';
import type { TBlog } from '@esm-front/shared/types';
import { BASE_URL } from '@esm-front/shared/variables';
import https from 'https';

type PageProps = {
	searchParams?: { [key: string]: string | string[] | undefined };
};

// Function to make HTTPS requests with SSL verification disabled
function makeSecureRequest(
	url: string,
	options: { method?: string; headers?: Record<string, string> } = {},
): Promise<any> {
	return new Promise((resolve, reject) => {
		const urlObj = new URL(url);

		const requestOptions = {
			hostname: urlObj.hostname,
			port: urlObj.port || 443,
			path: `${urlObj.pathname}${urlObj.search}`,
			method: options.method || 'GET',
			headers: options.headers || {},
			rejectUnauthorized: false, // Ignore SSL certificate issues
			timeout: 15000, // 15 second timeout
		};

		const req = https.request(requestOptions, (res) => {
			let data = '';

			res.on('data', (chunk) => {
				data += chunk;
			});

			res.on('end', () => {
				try {
					if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
						// For text responses (like image URLs)
						if (options.headers?.Accept === 'text/plain') {
							resolve(data);
						} else {
							// For JSON responses
							resolve(JSON.parse(data));
						}
					} else {
						reject(new Error(`Request failed with status code ${res.statusCode}`));
					}
				} catch (error) {
					reject(error);
				}
			});
		});

		req.on('error', (error) => {
			console.error('Error making request:', error);
			reject(error);
		});

		req.on('timeout', () => {
			req.destroy();
			reject(new Error('Request timed out'));
		});

		req.end();
	});
}

async function makeSecureRequestWithRetry(
	url: string,
	options: { method?: string; headers?: Record<string, string> } = {},
	retries = 3,
): Promise<any> {
	let lastError: Error | null = null;
	let delay = 1000;

	for (let attempt = 0; attempt < retries; attempt++) {
		try {
			return await makeSecureRequest(url, options);
		} catch (error) {
			lastError = error as Error;
			console.error(`Request attempt ${attempt + 1} failed:`, error);

			if (attempt < retries - 1) {
				await new Promise((resolve) => setTimeout(resolve, delay));
				delay *= 2;
			}
		}
	}

	throw lastError;
}

export const fetchBlogs = async ({
	searchParams,
}: PageProps): Promise<APIResponse<TBlog>> => {
	const page = searchParams?.page
		? Array.isArray(searchParams.page)
			? searchParams.page[0]
			: searchParams.page
		: '0';

	const take = searchParams?.take
		? Array.isArray(searchParams.take)
			? searchParams.take[0]
			: searchParams.take
		: '10';

	try {
		const data = await makeSecureRequestWithRetry(
			`${BASE_URL}/api/blog?page=${page}&take=${take}`,
		);

		return data;
	} catch (error) {
		console.error('Error fetching blogs:', error);
		return {
			data: [],
			meta: { total: 0, page: Number(page), take: Number(take) },
		};
	}
};

export const fetchBlog = async ({
	blogId,
}: {
	blogId: string;
}): Promise<TBlog> => {
	try {
		const data = await makeSecureRequestWithRetry(
			`${BASE_URL}/api/blog/${blogId}`,
		);

		return data;
	} catch (error) {
		console.error('Error fetching blog:', error);
		return {
			id: blogId,
			title: {
				en: 'Error loading blog',
				ru: 'Ошибка загрузки блога',
				uz: 'Blogni yuklashda xatolik',
			},
			content: {
				en: 'Unable to load blog content',
				ru: 'Невозможно загрузить содержимое блога',
				uz: "Blog tarkibini yuklab bo'lmadi",
			},
			createdAt: new Date().toISOString(),
			img: { id: '' },
		} as unknown as TBlog;
	}
};
