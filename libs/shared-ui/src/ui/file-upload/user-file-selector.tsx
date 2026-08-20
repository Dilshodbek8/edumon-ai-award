import { getFileController } from '@esm-front/shared';
import type { FileDataProps } from '@esm-front/shared/types';
import { UploadCloud } from 'lucide-react';
import { forwardRef, useEffect, useState } from 'react';
import { type DropzoneProps, useDropzone } from 'react-dropzone';
import { useTranslation } from 'react-i18next';
import { defaultProfileImage } from '../../assets';
import { Avatar, AvatarFallback, AvatarImage } from '../avatar';
import { Button } from '../button';

interface Props extends Omit<DropzoneProps, 'onDrop'> {
	onValueChange?: (
		value: File | undefined,
		previewUrl: string | undefined,
	) => void;
	disabled?: boolean;
	fileIdentifier?: string;
	handleDelete?: () => void;
}

const USER_ACCEPT_FILE_TYPES = {
	'image/*': ['.png', '.jpg', '.jpeg', '.svg', '.webp'],
};

export const UserFileSelector = forwardRef<HTMLDivElement, Props>(
	(
		{ onValueChange, disabled, accept, fileIdentifier, handleDelete, ...rest },
		ref,
	) => {
		const { t } = useTranslation();

		const [fileData, setFileData] = useState<FileDataProps>({
			previewUrl: null,
			file: null,
		});

		const [imageUrl, setImageUrl] = useState<string | undefined>(
			defaultProfileImage,
		);

		const { getRootProps, getInputProps } = useDropzone({
			onDrop: (acceptedFiles) => {
				const file = acceptedFiles[0];
				if (file) {
					// Check if the file is an image
					const isImage = file.type.startsWith('image/');
					const previewUrl = isImage ? URL.createObjectURL(file) : null;
					setFileData({ previewUrl, file: file });
					setImageUrl(previewUrl || defaultProfileImage);
					onValueChange?.(file, previewUrl!);
				}
			},
			multiple: false,
			disabled: disabled,
			accept: {
				...USER_ACCEPT_FILE_TYPES,
				...accept,
			},
			...rest,
		});

		useEffect(() => {
			if (!fileData.previewUrl && fileIdentifier) {
				getFileController({
					requestType: 'DEFAULT',
					fileIdentifier: fileIdentifier,
				})
					.then((data) => {
						setImageUrl(data);
					})
					.catch(() => {
						setImageUrl(defaultProfileImage);
					});
			}
		}, [fileData.previewUrl, fileIdentifier]);

		useEffect(() => {
			return () => {
				if (fileData.previewUrl) {
					URL.revokeObjectURL(fileData.previewUrl);
				}
			};
		}, [fileData.previewUrl]);

		function handleDeleteUserFile() {
			setFileData({ previewUrl: null, file: null });
			setImageUrl(defaultProfileImage);
			onValueChange?.(undefined, undefined);
			handleDelete?.();
		}

		return (
			<div className="flex items-center justify-between">
				<div {...getRootProps({ ref })}>
					<Avatar className="h-16 w-16 cursor-pointer" title="Click to upload photo">
						<AvatarImage alt="avatar" className="object-cover" src={imageUrl} />
						<AvatarFallback>
							<UploadCloud />
						</AvatarFallback>
					</Avatar>
					<input {...getInputProps()} />
				</div>
				<Button
					className="cursor-pointer text-red-500"
					disabled={!fileData?.file}
					variant="link"
					type="button"
					onClick={handleDeleteUserFile}
				>
					{t("O'chirish")}
				</Button>
				<div {...getRootProps()}>
					<input {...getInputProps()} />
					<Button disabled={!fileData?.file} type="button" variant="link">
						{t('Tahrirlash')}
					</Button>
				</div>
			</div>
		);
	},
);

UserFileSelector.displayName = 'UserFileSelector';
