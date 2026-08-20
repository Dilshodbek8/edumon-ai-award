import { ImagePlusIcon } from 'lucide-react';
import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '../../../dialog';
import { useEditorContext } from '../../context/editor-context';
import { ImageEditBlock } from './image-edit-block';

interface ImageEditDialogProps {
	readOnly?: boolean;
	organizationId?: string;
}

export const ImageEditDialog: React.FC<ImageEditDialogProps> = ({
	readOnly,
	organizationId,
}) => {
	const { t } = useTranslation();
	const [open, setOpen] = useState(false);
	const { editor, useBase64 } = useEditorContext();
	const fileInputRef = useRef<HTMLInputElement>(null);

	// Handle file selection for base64 mode
	const handleFileChange = React.useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			const files = e.target.files;
			if (!files?.length || !editor) return;

			const file = files[0];
			const reader = new FileReader();
			reader.onload = (event) => {
				const base64String = event.target?.result as string;
				editor.commands.setImages([
					{
						src: base64String,
						alt: file.name,
						title: file.name,
					},
				]);
			};
			reader.readAsDataURL(file);

			if (fileInputRef.current) {
				fileInputRef.current.value = '';
			}
		},
		[editor],
	);

	// When useBase64 is true, directly open file picker without modal
	const handleClick = React.useCallback(() => {
		if (useBase64) {
			fileInputRef.current?.click();
		} else {
			setOpen(true);
		}
	}, [useBase64]);

	// For base64 mode: just render the button and hidden file input
	if (useBase64) {
		return (
			<>
				<Button
					variant="ghost"
					size="icon"
					aria-readonly={readOnly}
					disabled={readOnly}
					onClick={handleClick}
				>
					<ImagePlusIcon />
				</Button>
				<input
					type="file"
					accept="image/*"
					ref={fileInputRef}
					className="hidden"
					onChange={handleFileChange}
				/>
			</>
		);
	}

	// Default: show dialog
	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button
					variant="ghost"
					size="icon"
					aria-readonly={readOnly}
					disabled={readOnly}
				>
					<ImagePlusIcon />
				</Button>
			</DialogTrigger>
			<DialogContent overlayClassName="z-50" className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>{t('Rasm yuklash')}</DialogTitle>
					<DialogDescription className="sr-only">
						{t('Qurilmadan yuklash')}
					</DialogDescription>
				</DialogHeader>
				<ImageEditBlock
					organizationId={organizationId}
					close={() => setOpen(false)}
				/>
			</DialogContent>
		</Dialog>
	);
};
