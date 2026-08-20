import { handleApiError, useFileControllerDelete } from '@esm-front/shared';
import type {
	FileDataProps,
	UploadedFileInfoProps,
} from '@esm-front/shared/types';
import { UploadCloud } from 'lucide-react';
import { forwardRef, type ReactNode, useEffect, useState } from 'react';
import { type DropzoneProps, useDropzone } from 'react-dropzone';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { cn } from '../../lib/utils';
import { Button } from '../button';
import { FilePreview } from './preview-uploaded-file';
import { SelectedFilePreview } from './selected-file-preview';
interface Props extends Omit<DropzoneProps, 'onDrop'> {
	readonly onValueChange?: (file: File | undefined, previewUrl?: string) => void;
	readonly className?: string;
	readonly acceptFilesPlaceholder?: string;
	readonly isImageVisible?: boolean;
	readonly file_identifier?: string;
	readonly isDeletePermissionGranted?: boolean;
	readonly uploadTriggerElement?: ReactNode;
	readonly removeUploadedFile?: (fileIdentifier?: string) => void;
	readonly onDeleteSuccess?: () => void;
	readonly disabled?: boolean;
	readonly uploadedFileInfo?: UploadedFileInfoProps;
	readonly uploadedFileInfoClassName?: string;
	readonly isDeleting?: boolean;
}

export const FileUploader = forwardRef<HTMLDivElement, Props>((props, ref) => {
	const [fileData, setFileData] = useState<FileDataProps>({
		previewUrl: null,
		file: null,
	});

	const {
		onValueChange,
		className,
		accept,
		acceptFilesPlaceholder = 'JPG or PNG (max 2MB)',
		isImageVisible = true,
		file_identifier: file_id,
		disabled,
		isDeletePermissionGranted = true,
		uploadTriggerElement,
		removeUploadedFile,
		onDeleteSuccess,
		uploadedFileInfo,
		uploadedFileInfoClassName,
		isDeleting = false,
		...rest
	} = props;

	const deleteMutation = useFileControllerDelete();

	function handleRemoveFile(fileIdentifier?: string) {
		if (fileIdentifier) {
			// If a custom removeUploadedFile handler is provided, use it instead of internal delete
			// This allows parent components to handle the delete flow (e.g., update card first, then delete file)
			if (removeUploadedFile) {
				removeUploadedFile(fileIdentifier);
				return;
			}

			// Default behavior: delete file directly via API
			deleteMutation.mutate(
				{ idOrPath: fileIdentifier },
				{
					onSuccess: () => {
						onDeleteSuccess?.();
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	}

	const { getRootProps, getInputProps, isDragActive } = useDropzone({
		onDrop: (acceptedFiles, fileRejections) => {
			const file = acceptedFiles[0];
			if (file) {
				const isImage = file.type.startsWith('image/');
				const previewUrl = isImage ? URL.createObjectURL(file) : null;
				setFileData({ previewUrl, file });
				onValueChange?.(file, previewUrl!);
			}

			if (fileRejections.length > 0) {
				for (const fileRejection of fileRejections) {
					const error = fileRejection.errors[0];
					toast.error(error.message);
				}
			}
		},
		multiple: false,
		disabled,
		maxFiles: 1,
		accept: { ...accept },
		...rest,
	});

	const { t } = useTranslation();

	useEffect(() => {
		if (fileData.previewUrl) {
			return () => URL.revokeObjectURL(fileData.previewUrl as string);
		}
	}, [fileData.previewUrl]);

	const hasUploadedFile = fileData.file || file_id;

	return (
		<div className={cn(className, 'w-full')} ref={ref}>
			{!hasUploadedFile && (
				<div
					{...getRootProps({
						role: 'button',
					})}
				>
					{uploadTriggerElement ? (
						<div>
							<input {...getInputProps()} />
							{uploadTriggerElement}
						</div>
					) : (
						<div
							className={cn(
								'flex w-full flex-col items-center justify-center rounded-md border bg-background p-7 text-center focus:bg-primary dark:bg-background',
								isDragActive && 'border-primary',
							)}
						>
							<div className="text-center">
								<Button type="button" variant="outline" className="mb-2" size="icon">
									<UploadCloud className="h-5 w-5" />
								</Button>
							</div>
							<input tabIndex={-1} {...getInputProps()} />
							<div className={cn(isDragActive && 'border-primary border-dashed')}>
								<p id="upload-description" className="text-sm">
									<span className="text-primary">{t('Fayl yuklash uchun bosing')}</span>
									<span className="ml-1 text-muted-foreground">
										{t('yoki faylni bu yerga tashlashingiz mumkin')}
									</span>
								</p>
								<p className="mt-2 text-sm">{acceptFilesPlaceholder}</p>
							</div>
						</div>
					)}
				</div>
			)}

			{isImageVisible && fileData.file ? (
				<SelectedFilePreview
					setFileData={setFileData}
					fileData={fileData}
					onValueChange={onValueChange!}
				/>
			) : (
				isImageVisible &&
				file_id && (
					<FilePreview
						className={uploadedFileInfoClassName}
						fileIdentifier={file_id}
						fileData={uploadedFileInfo}
						removeUploadedFile={handleRemoveFile}
						isDeletePermissionGranted={isDeletePermissionGranted}
						isDeleting={isDeleting}
					/>
				)
			)}
		</div>
	);
});

FileUploader.displayName = 'FileUploader';
