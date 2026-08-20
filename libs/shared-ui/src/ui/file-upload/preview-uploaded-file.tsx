import { useFormatBytes } from '@esm-front/shared/hooks';
import { useFileControllerFindOne } from '@esm-front/shared';
import type { UploadedFileInfoProps } from '@esm-front/shared/types';
import {
	ArrowBigDownDashIcon,
	ImageIcon,
	Loader2,
	Music,
	Trash2Icon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import { Button } from '../button';
import { Skeleton } from '../skeleton';
import { CompactAudioPlayer } from './compact-audio-player';

interface FilePreviewProps {
	fileIdentifier?: string;
	isDeletePermissionGranted?: boolean;
	fileData?: UploadedFileInfoProps;
	removeUploadedFile?: (fileIdentifier?: string) => void;
	className?: string;
	isFileDownloadable?: boolean;
	isDeleting?: boolean;
}

export function FilePreview(props: FilePreviewProps) {
	const {
		fileIdentifier,
		isDeletePermissionGranted = true,
		removeUploadedFile,
		fileData,
		className,
		isFileDownloadable = false,
		isDeleting = false,
	} = props;

	const { t } = useTranslation();
	const fileSizeFormatted = useFormatBytes(fileData?.size || 0);

	const hasPublicUrl = !!(fileData as any)?.is_public && !!fileData?.url;

	const { data: fetchedFile, isLoading } = useFileControllerFindOne<string>(
		fileIdentifier!,
		{ redirect: 'false' },
		{
			query: {
				enabled:
					!hasPublicUrl && !!fileIdentifier && typeof fileIdentifier === 'string',
				queryKey: ['uploaded-file', fileIdentifier],
				gcTime: 10000,
			},
		},
	);

	const file = hasPublicUrl ? fileData!.url : fetchedFile;

	function handleDownload() {
		window.open(file as string, '_blank');
	}

	if (isLoading) {
		return (
			<div className="flex items-center space-x-4 p-4">
				<Skeleton className="h-10 w-10 rounded-lg" />
				<div className="space-y-2">
					<Skeleton className="h-4 w-48" />
					<Skeleton className="h-3 w-24" />
				</div>
			</div>
		);
	}

	// Determine if file is audio or image based on mime type
	const isAudioFile = fileData?.mime_type?.startsWith('audio/');
	const isImageFile = fileData?.mime_type?.startsWith('image/');

	return (
		<div
			className={cn(
				'group relative my-2 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:shadow-md hover:border-slate-300',
				className,
			)}
		>
			{/* Header with type icon and actions */}
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-2">
					<div
						className={cn(
							'flex h-8 w-8 items-center justify-center rounded-lg',
							isAudioFile
								? 'bg-indigo-50 text-indigo-600'
								: 'bg-rose-50 text-rose-600',
						)}
					>
						{isAudioFile ? (
							<Music className="h-4 w-4" />
						) : (
							<ImageIcon className="h-4 w-4" />
						)}
					</div>
					<div>
						<p className="text-sm font-medium text-slate-800 truncate max-w-[200px]">
							{fileData?.original_name}
						</p>
						<p className="text-xs text-slate-400">{fileSizeFormatted}</p>
					</div>
				</div>
				<div className="flex items-center gap-1">
					{isFileDownloadable && (
						<Button
							size="icon"
							type="button"
							onClick={handleDownload}
							variant="ghost"
							className="h-8 w-8 text-slate-400 hover:text-slate-600 hover:bg-slate-50"
							aria-label={t('Download')}
							title="Download file"
						>
							<ArrowBigDownDashIcon className="h-4 w-4" />
						</Button>
					)}
					{isDeletePermissionGranted && (
						<Button
							size="icon"
							type="button"
							onClick={() => removeUploadedFile?.(fileIdentifier)}
							variant="ghost"
							className="h-8 w-8 text-slate-400 hover:text-rose-500 hover:bg-rose-50"
							title="Delete file"
							aria-label={t('Delete uploaded file')}
							disabled={isDeleting}
						>
							{isDeleting ? (
								<Loader2 className="h-4 w-4 animate-spin" />
							) : (
								<Trash2Icon className="h-4 w-4" />
							)}
						</Button>
					)}
				</div>
			</div>

			{/* Content Preview Area */}
			<div className="relative">
				{/* Image preview */}
				{isImageFile && fileIdentifier && file && (
					<div className="overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
						<img
							src={file as string}
							alt={fileData?.original_name || 'Preview'}
							className="mx-auto max-h-48 w-full object-contain p-2"
						/>
					</div>
				)}

				{/* Audio player */}
				{isAudioFile && fileIdentifier && file && (
					<CompactAudioPlayer url={file as string} />
				)}
			</div>
		</div>
	);
}
