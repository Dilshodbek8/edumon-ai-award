import { useEffect, useState } from 'react';
import type { FileControllerRequestType } from '@esm-front/shared/types';
import { getFileController } from '@esm-front/shared';

// Structural type — accepts FileDto, UploadedFileInfoProps, or any enriched
// image object from a backend response.
export interface FileLike {
	id?: string;
	url?: string;
	is_public?: boolean;
}

interface UseFileUrlOptions {
	fileId?: string;
	file?: FileLike;
	requestType?: FileControllerRequestType;
}

export function useFileUrl({
	fileId: externalFileId,
	file,
	requestType = 'CDN',
}: UseFileUrlOptions) {
	const [url, setUrl] = useState<string | undefined>(file?.url);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState(false);

	const fileId = externalFileId || file?.id;

	useEffect(() => {
		if (file?.url) {
			setUrl(file.url);
			return;
		}

		if (!fileId) return;

		setIsLoading(true);
		setError(false);

		getFileController({ fileIdentifier: fileId, requestType })
			.then((resolvedUrl) => {
				setUrl(resolvedUrl);
				setIsLoading(false);
			})
			.catch(() => {
				setError(true);
				setIsLoading(false);
			});
	}, [fileId, file?.url, requestType]);

	return { url, isLoading, error };
}
