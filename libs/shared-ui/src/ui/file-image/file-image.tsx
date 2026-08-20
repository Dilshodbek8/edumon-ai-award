import { type FileLike, useFileUrl } from '@esm-front/shared/hooks';
import { Loader2 } from 'lucide-react';

interface FileImageProps {
	imageFileId?: string;
	file?: FileLike;
	alt?: string;
	className?: string;
}

export function FileImage({
	imageFileId,
	file,
	alt = 'Image',
	className,
}: FileImageProps) {
	const directUrl = file?.url;
	const {
		url: fetchedUrl,
		isLoading,
		error,
	} = useFileUrl({
		fileId: directUrl ? undefined : imageFileId,
		file: directUrl ? undefined : file,
	});

	const url = directUrl || fetchedUrl;
	const fileId = imageFileId || file?.id;

	if (!fileId && !directUrl) return null;

	if (isLoading) {
		return (
			<div className="flex items-center justify-center h-32 bg-muted/30 rounded-lg">
				<Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
			</div>
		);
	}

	if (error || !url) return null;

	return (
		<img
			src={url}
			alt={alt}
			className={className || 'w-full max-h-64 object-contain rounded-lg'}
		/>
	);
}
