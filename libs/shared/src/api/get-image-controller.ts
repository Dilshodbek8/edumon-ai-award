import type { FileControllerRequestType } from '../types';
import { BASE_URL } from '../variables';
import { apiClientInstance } from './axios';

const controller = '/file';

type GetFileControllerParams = {
	// if the request type is CDN, the file will not be fetched from the server
	requestType?: FileControllerRequestType;
	fileIdentifier: string;
};

export async function getFileController({
	fileIdentifier,
	requestType = 'DEFAULT',
}: GetFileControllerParams): Promise<string> {
	if (!fileIdentifier) {
		throw new Error('File identifier is required for this request.');
	}

	if (requestType === 'CDN') {
		// ?redirect=true → 302 to real URL, usable in <img src>.
		return `${BASE_URL}/api/file/${fileIdentifier}?redirect=true`;
	}

	if (requestType === 'DEFAULT') {
		try {
			const response = await apiClientInstance.get<string>(
				`api${controller}/${fileIdentifier}`,
			);
			return response.data;
		} catch (error) {
			console.error('Failed to fetch file:', error);
			throw error;
		}
	}

	throw new Error('Invalid request type.');
}
