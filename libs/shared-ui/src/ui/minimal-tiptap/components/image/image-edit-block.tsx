import {
	fileControllerFindOne,
	handleApiError,
	useFileControllerUploadFile,
} from '@esm-front/shared';
import type { UploadedFileInfoProps } from '@esm-front/shared/types';
import { nanoid } from 'nanoid';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { Button } from '../../../button';
import { Input } from '../../../input';
import { Label } from '../../../label';
import { useEditorContext } from '../../context/editor-context';

interface ImageEditBlockProps {
	close: () => void;
	organizationId?: string;
}

export const ImageEditBlock = ({
	close,
	organizationId,
}: ImageEditBlockProps) => {
	const fileInputRef = React.useRef<HTMLInputElement>(null);
	const [link, setLink] = React.useState('');
	const { t } = useTranslation();
	const {
		editor,
		diagramMode,
		startQuestionNumber,
		endQuestionNumber,
		useBase64,
	} = useEditorContext();

	const { mutateAsync, isPending } = useFileControllerUploadFile();
	const [isProcessing, setIsProcessing] = React.useState(false);

	// Auto-trigger file picker when useBase64 is true
	React.useEffect(() => {
		if (useBase64 && fileInputRef.current) {
			fileInputRef.current.click();
		}
	}, [useBase64]);

	if (!editor) return null;

	const handleClick = React.useCallback(() => {
		fileInputRef.current?.click();
	}, []);

	const handleFile = React.useCallback(
		async (e: React.ChangeEvent<HTMLInputElement>) => {
			const files = e.target.files;
			if (!files?.length) return;

			const selectedFile: File = files[0];

			if (useBase64) {
				// Convert to base64 instead of uploading
				handleBase64Upload(selectedFile);
			} else {
				uploadServer(selectedFile);
			}

			if (fileInputRef.current) {
				fileInputRef.current.value = '';
			}
		},
		[editor, close, organizationId, useBase64],
	);

	async function handleBase64Upload(file: File) {
		setIsProcessing(true);
		try {
			const reader = new FileReader();
			reader.onload = (event) => {
				const base64String = event.target?.result as string;

				if (diagramMode) {
					// Create DiagramLabelling node with base64
					editor?.commands.setDiagramLabelling({
						src: base64String,
						startQuestionNumber: startQuestionNumber || 1,
						endQuestionNumber: endQuestionNumber || 5,
					});
				} else {
					// Create regular Image node with base64
					editor?.commands.setImages([
						{
							src: base64String,
							alt: file.name,
							title: file.name,
						},
					]);
				}

				setIsProcessing(false);
				close();
			};
			reader.onerror = () => {
				toast.error(t('Failed to read file'));
				setIsProcessing(false);
			};
			reader.readAsDataURL(file);
		} catch (error) {
			console.error('Error converting to base64:', error);
			toast.error(t('Failed to process image'));
			setIsProcessing(false);
		}
	}

	async function uploadServer(file: File) {
		if (!organizationId) {
			toast.error(t('Organization ID is required'));
			return;
		}

		mutateAsync(
			{
				data: {
					file,
					org_id: organizationId,
					is_public: true,
				},
			},
			{
				onSuccess: async (res) => {
					try {
						const result = res as unknown as UploadedFileInfoProps;
						const uploadedFile = await getUploadedFile(result);

						toast.success(t('Mufaqiyatli yuklandi'));

						console.log('Uploaded file:', uploadedFile);

						if (uploadedFile) {
							// Check if diagram mode is enabled
							if (diagramMode) {
								// Create DiagramLabelling node
								console.log('Creating diagram node with:', {
									src: uploadedFile.src,
									startQuestionNumber: startQuestionNumber || 1,
									endQuestionNumber: endQuestionNumber || 5,
								});

								const success = editor?.commands.setDiagramLabelling({
									src: uploadedFile.src,
									startQuestionNumber: startQuestionNumber || 1,
									endQuestionNumber: endQuestionNumber || 5,
								});

								console.log('Diagram node created:', success);
							} else {
								// Create regular Image node
								editor?.commands.setImages([
									{
										src: uploadedFile.src,
										alt: uploadedFile.title,
										title: uploadedFile.title,
									},
								]);
							}

							close();
						}
					} catch (error) {
						console.error('Error processing uploaded file:', error);
						toast.error(t('Failed to process uploaded image'));
					}
				},
				onError: (err) => {
					handleApiError(err);
					toast.error(t('Upload failed'));
				},
			},
		);
	}

	async function getUploadedFile(
		uploadedFileRes: UploadedFileInfoProps,
	): Promise<{ id: string; src: string; title: string } | null> {
		try {
			const fileURL = await fileControllerFindOne(uploadedFileRes.id, {
				redirect: 'false',
			});

			if (fileURL === undefined) {
				return {
					id: nanoid(),
					src: 'https://template.tiptap.dev/images/tiptap-ui-placeholder-image.jpg',
					title: t('Cannot GET uploaded image'),
				};
			}

			return {
				id: nanoid(),
				src: fileURL as string,
				title: uploadedFileRes.original_name,
			};
		} catch (error) {
			console.error('Error getting uploaded file:', error);
			toast.error(t('Failed to retrieve uploaded file'));
			return null;
		}
	}

	const handleSubmit = React.useCallback(
		(e: React.FormEvent<HTMLFormElement>) => {
			e.preventDefault();
			e.stopPropagation();

			if (!link) {
				toast.error(t('Link required'));
				return;
			}

			editor.commands.setImages([
				{
					src: link,
					title: 'Set an link image',
				},
			]);
			close();
		},
		[editor, link, close],
	);

	// When useBase64 is true, show simplified UI (just file picker)
	if (useBase64) {
		return (
			<div className="space-y-4">
				<Button
					type="button"
					className="w-full"
					loading={isProcessing}
					onClick={handleClick}
				>
					{t('Upload from your computer')}
				</Button>

				<input
					type="file"
					accept="image/*"
					ref={fileInputRef}
					className="hidden"
					onChange={handleFile}
				/>
			</div>
		);
	}

	// Default UI with link input option
	return (
		<form onSubmit={handleSubmit} className="space-y-6">
			<div className="space-y-1">
				<Label htmlFor="image-link">{t('Attach an image link')}</Label>
				<div className="flex">
					<Input
						id="image-link"
						type="url"
						required
						placeholder="https://example.com/image.jpg"
						value={link}
						className="grow"
						onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
							setLink(e.target.value)
						}
					/>
					<Button type="submit" className="ml-1">
						{t('Saqlash')}
					</Button>
				</div>
			</div>

			<div className="relative">
				<div className="absolute inset-0 flex items-center">
					<span className="w-full border-t" />
				</div>
				<div className="relative flex justify-center text-xs uppercase">
					<span className="bg-background px-2 text-muted-foreground">{t('or')}</span>
				</div>
			</div>

			<Button
				type="button"
				disabled={!organizationId}
				className="w-full"
				loading={isPending}
				onClick={handleClick}
			>
				{t('Upload from your computer')}
			</Button>

			{!organizationId && (
				<p className="text-sm text-muted-foreground text-center">
					{t('Organization ID is required for upload')}
				</p>
			)}

			<input
				type="file"
				accept="image/*"
				ref={fileInputRef}
				className="hidden"
				onChange={handleFile}
			/>
		</form>
	);
};

export default ImageEditBlock;
