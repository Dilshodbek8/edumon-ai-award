import { useFormatBytes } from '@esm-front/shared/hooks';
import type { FileDataProps } from '@esm-front/shared/types';
import { ImageIcon, Music, Trash2Icon } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib';
import { Button } from '../button';
import { CompactAudioPlayer } from './compact-audio-player';

export function SelectedFilePreview(props: {
	fileData?: FileDataProps;
	setFileData?: Dispatch<SetStateAction<FileDataProps>>;
	onValueChange: (file: File | undefined, previewUrl?: string) => void;
}) {
	const { fileData, setFileData, onValueChange } = props;
	const { t } = useTranslation();
	const fileSizeFormatted = useFormatBytes(fileData?.file?.size || 0);
	const [audioUrl, setAudioUrl] = useState<string | null>(null);

	const isImageFile = fileData?.file?.type?.startsWith('image/');
	const isAudioFile = fileData?.file?.type?.startsWith('audio/');

	// Create blob URL for audio files
	useEffect(() => {
		if (isAudioFile && fileData?.file) {
			const url = URL.createObjectURL(fileData.file);
			setAudioUrl(url);
			return () => URL.revokeObjectURL(url);
		}
		setAudioUrl(null);
	}, [fileData?.file, isAudioFile]);

	function onRemove() {
		onValueChange?.(undefined, undefined);
		setFileData?.({ previewUrl: null, file: null });
	}

	if (!fileData?.file) {
		return null;
	}

	return (
		<div
			role="region"
			aria-label="Uploaded file preview"
			className={cn(
				'group relative my-2 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:shadow-md hover:border-slate-300',
			)}
		>
			{/* Header with type icon and delete button */}
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-2">
					<div
						className={cn(
							'flex h-8 w-8 items-center justify-center rounded-lg',
							isAudioFile ? 'bg-indigo-50 text-indigo-600' : 'bg-rose-50 text-rose-600',
						)}
					>
						{isAudioFile ? <Music className="h-4 w-4" /> : <ImageIcon className="h-4 w-4" />}
					</div>
					<div>
						<p className="text-sm font-medium text-slate-800 truncate max-w-[200px]">
							{fileData.file.name}
						</p>
						<p className="text-xs text-slate-400">{fileSizeFormatted}</p>
					</div>
				</div>
				<Button
					onClick={onRemove}
					size="icon"
					type="button"
					variant="ghost"
					className="h-8 w-8 text-slate-400 hover:text-rose-500 hover:bg-rose-50"
					aria-label={t('Delete uploaded file')}
				>
					<Trash2Icon className="h-4 w-4" />
				</Button>
			</div>

			{/* Content Preview Area */}
			<div className="relative">
				{/* Image preview */}
				{isImageFile && fileData.previewUrl && (
					<div className="overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
						<img
							src={fileData.previewUrl}
							alt={fileData.file.name || 'Preview'}
							className="mx-auto max-h-48 w-full object-contain p-2"
						/>
					</div>
				)}

				{/* Audio player */}
				{isAudioFile && audioUrl && <CompactAudioPlayer url={audioUrl} />}
			</div>
		</div>
	);
}
