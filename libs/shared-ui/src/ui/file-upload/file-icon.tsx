import {
	ArchiveFileIcon,
	AudioFileIcon,
	CodeFileIcon,
	DefaultFileIcon,
	ExcelFileIcon,
	ImageFileIcon,
	PdfFileIcon,
	PowerPointFileIcon,
	VideoFileIcon,
	WordFileIcon,
} from './custom-file-icons';

interface FileIconProps {
	mimeType?: string;
	fileName?: string;
	className?: string;
}

export function FileIcon({ mimeType, fileName, className }: FileIconProps) {
	// Determine file type from mime type or file extension if mime type is not available
	const getFileType = () => {
		if (mimeType) {
			if (mimeType.startsWith('image/')) return 'image';
			if (mimeType.startsWith('video/')) return 'video';
			if (mimeType.startsWith('audio/')) return 'audio';
			if (mimeType === 'application/pdf') return 'pdf';
			if (
				mimeType ===
					'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
				mimeType === 'application/msword'
			)
				return 'word';
			if (
				mimeType ===
					'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
				mimeType === 'application/vnd.ms-excel' ||
				mimeType === 'text/csv'
			)
				return 'excel';
			if (
				mimeType ===
					'application/vnd.openxmlformats-officedocument.presentationml.presentation' ||
				mimeType === 'application/vnd.ms-powerpoint'
			)
				return 'powerpoint';
			if (
				mimeType.startsWith('text/') ||
				mimeType === 'application/json' ||
				mimeType === 'application/xml'
			)
				return 'code';
			if (
				mimeType === 'application/zip' ||
				mimeType === 'application/x-rar-compressed' ||
				mimeType === 'application/x-7z-compressed'
			)
				return 'archive';
		} else if (fileName) {
			const extension = fileName.split('.').pop()?.toLowerCase();
			if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(extension || ''))
				return 'image';
			if (['mp4', 'webm', 'avi', 'mov'].includes(extension || '')) return 'video';
			if (['mp3', 'wav', 'ogg'].includes(extension || '')) return 'audio';
			if (extension === 'pdf') return 'pdf';
			if (['doc', 'docx', 'odt', 'rtf'].includes(extension || '')) return 'word';
			if (['xls', 'xlsx', 'csv', 'ods'].includes(extension || '')) return 'excel';
			if (['ppt', 'pptx'].includes(extension || '')) return 'powerpoint';
			if (
				['txt', 'js', 'ts', 'html', 'css', 'json', 'xml', 'md'].includes(
					extension || '',
				)
			)
				return 'code';
			if (['zip', 'rar', '7z', 'tar', 'gz'].includes(extension || ''))
				return 'archive';
		}
		return 'default';
	};

	const fileType = getFileType();

	// Return the appropriate custom icon based on file type
	switch (fileType) {
		case 'image':
			return <ImageFileIcon className={className} />;
		case 'pdf':
			return <PdfFileIcon className={className} />;
		case 'word':
			return <WordFileIcon className={className} />;
		case 'excel':
			return <ExcelFileIcon className={className} />;
		case 'powerpoint':
			return <PowerPointFileIcon className={className} />;
		case 'code':
			return <CodeFileIcon className={className} />;
		case 'audio':
			return <AudioFileIcon className={className} />;
		case 'video':
			return <VideoFileIcon className={className} />;
		case 'archive':
			return <ArchiveFileIcon className={className} />;
		default:
			return <DefaultFileIcon className={className} />;
	}
}
