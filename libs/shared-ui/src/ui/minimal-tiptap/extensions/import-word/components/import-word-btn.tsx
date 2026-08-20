import { FileBarChartIcon } from 'lucide-react';
import mammoth from 'mammoth';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { Button } from '../../../../button';
import { useEditorContext } from '../../../context/editor-context';
import { base64ToBlob, blobToFile } from '../utils/convert-word';
import { hasExtension } from '../utils/has-extension';

interface ImportWordButtonProps {
	convert?: (file: File) => Promise<string>;
	limit?: number;
	mammothOptions?: any;
}

function ImportWordButton({
	convert,
	limit = 5 * 1024 * 1024,
	mammothOptions,
}: ImportWordButtonProps) {
	const { t } = useTranslation();
	const [loading, setLoading] = useState(false);
	const fileInput = useRef<HTMLInputElement>(null);

	const { editor, readOnly } = useEditorContext();

	const triggerFileInput = () => {
		fileInput.current?.click();
	};

	const handleFileChange = async (
		event: React.ChangeEvent<HTMLInputElement>,
	) => {
		const file = event.target.files?.[0];
		if (!file) return;

		if (file.size > limit) {
			toast.warn(t('Limit size exceeded'));
			return;
		}

		try {
			setLoading(true);
			await importWord(file);
		} catch (error) {
			toast.error(t('Failed to import file'));
			console.error('Error importing Word file:', error);
		} finally {
			setLoading(false);
		}
	};

	const filterImages = async (html: string): Promise<string> => {
		const parser = new DOMParser();
		const doc = parser.parseFromString(html, 'text/html');
		const images = doc.querySelectorAll('img');

		const { editor } = useEditorContext();

		if (!editor) return doc.body.innerHTML;

		if (images.length === 0) return doc.body.innerHTML;

		const hasImage = hasExtension(editor, 'image');
		if (!hasImage) {
			toast.error('Image extension not found, unable to convert image');
			return doc.body.innerHTML;
		}

		const uploadOptions = editor.extensionManager.extensions.find(
			(extension) => extension.name === 'importWord',
		)?.options;

		if (!uploadOptions || typeof uploadOptions.upload !== 'function') {
			return doc.body.innerHTML;
		}

		const files: File[] = [];
		for (const img of Array.from(images)) {
			const originalSrc = img.getAttribute('src');
			if (!originalSrc) continue;

			const blob = base64ToBlob(originalSrc, 'image/jpeg');
			const file = blobToFile(blob, 'image.jpeg');
			files.push(file);
		}

		const uploadRes = await uploadOptions.upload(files);
		for (const [i, img] of Array.from(images).entries()) {
			img.setAttribute('src', uploadRes[i].src);
			const parent = img.parentElement;
			if (parent?.tagName === 'P') {
				parent.insertAdjacentElement('beforebegin', img);
				if (!parent.hasChildNodes() && parent.textContent === '') {
					parent.remove();
				}
			}
		}

		return doc.body.innerHTML;
	};

	const importWord = async (importFile: File) => {
		let htmlResult: string;

		if (convert) {
			htmlResult = await convert(importFile);
		} else {
			const arrayBuffer = await importFile.arrayBuffer();
			const { value } = await mammoth.convertToHtml(
				{ arrayBuffer },
				mammothOptions,
			);
			htmlResult = value;
		}

		const filteredHtml = await filterImages(htmlResult);
		editor?.chain().setContent(filteredHtml, true).run();
	};

	if (!editor) return null;

	return (
		<>
			<Button
				loading={loading}
				size="icon"
				type="button"
				aria-readonly={readOnly}
				disabled={readOnly}
				variant="ghost"
				onClick={triggerFileInput}
			>
				<FileBarChartIcon />
			</Button>

			<input
				accept=".docx"
				onChange={handleFileChange}
				ref={fileInput}
				type="file"
				style={{ display: 'none' }}
			/>
		</>
	);
}

export default ImportWordButton;
