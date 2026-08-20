import type { FileDto } from '@esm-front/shared';
import { useFileUrl } from '@esm-front/shared/hooks';
import { Loader2 } from 'lucide-react';

interface CardImageProps {
	imageFileId?: string;
	file?: FileDto;
	alt?: string;
	className?: string;
}

export function CardImage({
	imageFileId,
	file,
	alt = 'Card image',
	className,
}: CardImageProps) {
	const { url, isLoading, error } = useFileUrl({
		fileId: imageFileId,
		file,
	});

	const fileId = imageFileId || file?.id;

	if (!fileId) return null;

	if (isLoading) {
		return (
			<div className="flex items-center justify-center h-32 bg-muted/30 rounded-lg">
				<Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
			</div>
		);
	}

	if (error || !url) return null;

	return (
		// biome-ignore lint/performance/noImgElement: Using standard img for Vite project
		<img
			src={url}
			alt={alt}
			className={className || 'w-full max-h-64 object-contain rounded-lg'}
		/>
	);
}
