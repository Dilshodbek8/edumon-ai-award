import {
	getFileController,
	handleApiError,
	useFileControllerUploadFile,
	useFileControllerDelete,
} from '@esm-front/shared';
import type { UploadedFileInfoProps } from '@esm-front/shared/types';
import { Button } from '@esm-front/shared-ui';
import { nanoid } from 'nanoid';
import React, { useCallback, useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { Upload, Trash2, Image as ImageIcon } from 'lucide-react';

export interface DiagramItem {
	id: string | null;
	questionNumber: number;
	x: number; // 0-1 normalized (center X)
	y: number; // 0-1 normalized (center Y)
	width?: number; // 0-1 normalized
	height?: number; // 0-1 normalized
}

interface DiagramUploaderProps {
	value: string; // HTML string with diagram data
	onChange: (html: string) => void;
	organizationId?: string;
	startQuestionNumber: number;
	endQuestionNumber: number;
}

interface DragState {
	questionNumber: number;
	startX: number;
	startY: number;
	itemStartX: number;
	itemStartY: number;
	itemStartWidth: number;
	itemStartHeight: number;
	mode: 'move' | 'resize';
}

export function DiagramUploader({
	value,
	onChange,
	organizationId,
	startQuestionNumber,
	endQuestionNumber,
}: DiagramUploaderProps) {
	const { t } = useTranslation();
	const fileInputRef = useRef<HTMLInputElement>(null);
	const imageContainerRef = useRef<HTMLDivElement>(null);
	const [imageUrl, setImageUrl] = useState<string>('');
	const [fileId, setFileId] = useState<string | null>(null);
	const [diagramItems, setDiagramItems] = useState<DiagramItem[]>([]);
	const [dragState, setDragState] = useState<DragState | null>(null);

	const { mutateAsync: uploadFile, isPending } = useFileControllerUploadFile();
	const { mutateAsync: deleteFile, isPending: isDeleting } =
		useFileControllerDelete();

	// Parse existing value on mount and refetch image URL if needed
	React.useEffect(() => {
		if (!value) return;

		// Extract image src and diagram items from HTML
		const parser = new DOMParser();
		const doc = parser.parseFromString(value, 'text/html');
		const img = doc.querySelector('img[data-diagram-items]');

		if (img) {
			const storedSrc = img.getAttribute('src') || '';
			const storedFileId = img.getAttribute('data-file-id') || null;
			const itemsJson = img.getAttribute('data-diagram-items') || '[]';

			setFileId(storedFileId);
			try {
				setDiagramItems(JSON.parse(itemsJson));
			} catch (e) {
				setDiagramItems([]);
			}

			// Refetch fresh URL if we have a file ID (S3 URLs expire after 1 hour)
			if (storedFileId) {
				getFileController({ fileIdentifier: storedFileId, requestType: 'CDN' })
					.then((freshUrl) => {
						if (typeof freshUrl === 'string' && freshUrl) {
							setImageUrl(freshUrl);
						} else {
							// Fallback to stored URL if refetch fails
							setImageUrl(storedSrc);
						}
					})
					.catch((err) => {
						console.error('Failed to refetch diagram image URL:', err);
						// Fallback to stored URL
						setImageUrl(storedSrc);
					});
			} else {
				// No file ID, use stored src
				setImageUrl(storedSrc);
			}
		}
	}, [value]);

	const updateHTML = useCallback(
		(src: string, fileId: string | null, items: DiagramItem[]) => {
			const itemsJson = JSON.stringify(items);
			const minQ =
				items.length > 0
					? Math.min(...items.map((i) => i.questionNumber))
					: startQuestionNumber;
			const maxQ =
				items.length > 0
					? Math.max(...items.map((i) => i.questionNumber))
					: endQuestionNumber;

			// Store file ID in data-file-id attribute so we can regenerate URL later
			const html = `<img src="${src}" id="${nanoid()}" data-file-id="${fileId || ''}" data-diagram-items='${itemsJson}' data-start-question="${minQ}" data-end-question="${maxQ}" organizationid="${organizationId}" />`;
			onChange(html);
		},
		[startQuestionNumber, endQuestionNumber, organizationId, onChange],
	);

	const handleImageClick = useCallback(
		(e: React.MouseEvent<HTMLImageElement>) => {
			if (!imageContainerRef.current) return;

			// Find the next available question number
			const usedNumbers = diagramItems.map((item) => item.questionNumber);
			let nextNumber = startQuestionNumber;
			while (usedNumbers.includes(nextNumber) && nextNumber <= endQuestionNumber) {
				nextNumber++;
			}

			if (nextNumber > endQuestionNumber) {
				toast.warning(
					t('Barcha savol raqamlari joylashtrilgan ({{start}}-{{end}})', {
						start: startQuestionNumber,
						end: endQuestionNumber,
					}),
				);
				return;
			}

			// Get click position relative to image
			const rect = imageContainerRef.current.getBoundingClientRect();
			const x = (e.clientX - rect.left) / rect.width;
			const y = (e.clientY - rect.top) / rect.height;

			// Add marker at click position with default size
			const newItem: DiagramItem = {
				id: null,
				questionNumber: nextNumber,
				x: Math.max(0.05, Math.min(0.95, x)),
				y: Math.max(0.05, Math.min(0.95, y)),
				width: 0.15,
				height: 0.08,
			};

			const updatedItems = [...diagramItems, newItem];
			setDiagramItems(updatedItems);
			updateHTML(imageUrl, fileId, updatedItems);
		},
		[
			imageUrl,
			fileId,
			diagramItems,
			startQuestionNumber,
			endQuestionNumber,
			t,
			updateHTML,
		],
	);

	const handleRemoveMarker = useCallback(
		(questionNumber: number) => {
			const updatedItems = diagramItems.filter(
				(item) => item.questionNumber !== questionNumber,
			);
			setDiagramItems(updatedItems);
			updateHTML(imageUrl, fileId, updatedItems);
		},
		[diagramItems, imageUrl, fileId, updateHTML],
	);

	const handleMouseDown = useCallback(
		(e: React.MouseEvent, item: DiagramItem, mode: 'move' | 'resize') => {
			e.stopPropagation();
			if (!imageContainerRef.current) return;

			const rect = imageContainerRef.current.getBoundingClientRect();
			const x = (e.clientX - rect.left) / rect.width;
			const y = (e.clientY - rect.top) / rect.height;

			setDragState({
				questionNumber: item.questionNumber,
				startX: x,
				startY: y,
				itemStartX: item.x,
				itemStartY: item.y,
				itemStartWidth: item.width || 0.15,
				itemStartHeight: item.height || 0.08,
				mode,
			});
		},
		[],
	);

	const handleMouseMove = useCallback(
		(e: React.MouseEvent) => {
			if (!dragState || !imageContainerRef.current) return;

			const rect = imageContainerRef.current.getBoundingClientRect();
			const x = (e.clientX - rect.left) / rect.width;
			const y = (e.clientY - rect.top) / rect.height;

			const deltaX = x - dragState.startX;
			const deltaY = y - dragState.startY;

			// Use flushSync to force immediate re-render for smooth visual feedback
			ReactDOM.flushSync(() => {
				setDiagramItems((prevItems) => {
					return prevItems.map((item) => {
						if (item.questionNumber !== dragState.questionNumber) return item;

						if (dragState.mode === 'move') {
							return {
								...item,
								x: Math.max(0.05, Math.min(0.95, dragState.itemStartX + deltaX)),
								y: Math.max(0.05, Math.min(0.95, dragState.itemStartY + deltaY)),
							};
						} else {
							// Resize mode - use stored initial width/height instead of current item
							const newWidth = Math.max(
								0.05,
								Math.min(0.4, dragState.itemStartWidth + deltaX),
							);
							const newHeight = Math.max(
								0.04,
								Math.min(0.2, dragState.itemStartHeight + deltaY),
							);
							return {
								...item,
								width: newWidth,
								height: newHeight,
							};
						}
					});
				});
			});
		},
		[dragState],
	);

	const handleMouseUp = useCallback(() => {
		if (dragState) {
			// Update HTML only once when drag ends (not during every move)
			updateHTML(imageUrl, fileId, diagramItems);
		}
		setDragState(null);
	}, [dragState, imageUrl, fileId, diagramItems, updateHTML]);

	const handleFileSelect = useCallback(
		async (e: React.ChangeEvent<HTMLInputElement>) => {
			const files = e.target.files;
			if (!files?.length || !organizationId) return;

			const selectedFile = files[0];

			try {
				const res = await uploadFile({
					data: {
						file: selectedFile,
						org_id: organizationId,
					},
				});

				const result = res as unknown as UploadedFileInfoProps;
				const fileURL = await getFileController({ fileIdentifier: result.id, requestType: 'CDN' });

				if (fileURL !== undefined && fileURL !== null) {
					const url = fileURL as string;
					setImageUrl(url);
					setFileId(result.id); // Store file ID for future URL regeneration
					setDiagramItems([]);
					updateHTML(url, result.id, []);
					toast.success(t('Rasm muvaffaqiyatli yuklandi'));
				}
			} catch (error) {
				handleApiError(error);
				toast.error(t('Rasmni yuklashda xatolik'));
			}

			if (fileInputRef.current) {
				fileInputRef.current.value = '';
			}
		},
		[organizationId, uploadFile, t, updateHTML],
	);

	const handleDeleteDiagram = useCallback(async () => {
		if (!fileId) {
			// No file to delete from backend, just clear state
			setImageUrl('');
			setFileId(null);
			setDiagramItems([]);
			onChange('');
			return;
		}

		try {
			// Delete file from backend (API expects idOrPath parameter)
			await deleteFile({ idOrPath: fileId });

			// Clear state
			setImageUrl('');
			setFileId(null);
			setDiagramItems([]);
			onChange('');

			toast.success(t("Diagram o'chirildi"));
		} catch (error) {
			handleApiError(error);
			toast.error(t("Diagramni o'chirishda xatolik"));
		}
	}, [fileId, deleteFile, onChange, t]);

	return (
		<div className="space-y-4">
			<div className="flex items-center gap-3">
				<Button
					type="button"
					variant="outline"
					disabled={!organizationId || isPending}
					loading={isPending}
					onClick={() => fileInputRef.current?.click()}
					className="flex items-center gap-2"
				>
					<Upload className="w-4 h-4" />
					{imageUrl ? t('Rasmni almashtirish') : t('Rasm yuklash')}
				</Button>
				{imageUrl && (
					<Button
						type="button"
						variant="destructive"
						disabled={isDeleting}
						loading={isDeleting}
						onClick={handleDeleteDiagram}
						className="flex items-center gap-2"
					>
						<Trash2 className="w-4 h-4" />
						{t("O'chirish")}
					</Button>
				)}
			</div>

			<input
				ref={fileInputRef}
				type="file"
				accept="image/*"
				className="hidden"
				onChange={handleFileSelect}
			/>

			{imageUrl && (
				<div className="space-y-3">
					{/* Instructions Card */}
					<div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
						<h4 className="text-sm font-semibold text-blue-900 mb-2 flex items-center gap-2">
							<ImageIcon className="w-4 h-4" />
							{t('Qanday foydalanish')}
						</h4>
						<ul className="text-sm text-blue-800 space-y-1">
							<li>
								• <strong>{t("Belgi qo'shish")}:</strong> {t('Rasmni bosing')}
							</li>
							<li>
								• <strong>{t('Siljitish')}:</strong>{' '}
								{t('Belgi ustiga bosib sudrab oling')}
							</li>
							<li>
								• <strong>{t("O'lcham")}:</strong>{' '}
								{t("O'ng pastki burchakni tortib oling")}
							</li>
							<li>
								• <strong>{t("O'chirish")}:</strong>{' '}
								{t('Belgi ustiga hover qiling va × bosing')}
							</li>
						</ul>
					</div>

					{/* Diagram Container */}
					<div
						ref={imageContainerRef}
						className="relative border-2 border-gray-300 rounded-lg overflow-hidden select-none bg-gray-50 shadow-sm hover:border-blue-400 transition-colors"
						onMouseMove={handleMouseMove}
						onMouseUp={handleMouseUp}
						onMouseLeave={handleMouseUp}
					>
						<img
							src={imageUrl}
							alt="Diagram"
							className="w-full h-auto select-none cursor-crosshair"
							draggable={false}
							onClick={handleImageClick}
						/>
						{diagramItems.map((item) => {
							const width = (item.width || 0.15) * 100;
							const height = (item.height || 0.08) * 100;
							const left = item.x * 100 - width / 2;
							const top = item.y * 100 - height / 2;

							return (
								<div
									key={item.questionNumber}
									className="absolute border-2 border-blue-600 bg-blue-500/30 backdrop-blur-sm flex items-center justify-center cursor-move group hover:bg-blue-500/40 hover:border-blue-700 hover:shadow-lg transition-all rounded"
									style={{
										left: `${left}%`,
										top: `${top}%`,
										width: `${width}%`,
										height: `${height}%`,
									}}
									onMouseDown={(e) => handleMouseDown(e, item, 'move')}
								>
									<span className="text-blue-900 font-bold text-lg select-none pointer-events-none drop-shadow-sm">
										{item.questionNumber}
									</span>

									{/* Resize handle */}
									<div
										className="absolute -bottom-1 -right-1 w-8 h-8 cursor-se-resize opacity-0 group-hover:opacity-100 transition-opacity"
										onMouseDown={(e) => {
											e.stopPropagation();
											handleMouseDown(e, item, 'resize');
										}}
									>
										<div className="absolute bottom-1 right-1 w-3 h-3 bg-blue-700 rounded-sm shadow" />
									</div>

									{/* Delete button */}
									<button
										type="button"
										className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-600 hover:bg-red-700 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center shadow-md"
										onClick={(e) => {
											e.stopPropagation();
											handleRemoveMarker(item.questionNumber);
										}}
									>
										×
									</button>
								</div>
							);
						})}
					</div>

					{/* Stats */}
					<div className="flex items-center justify-between text-sm">
						<p className="text-gray-600">
							{t('Belgilangan')}:{' '}
							<strong className="text-gray-900">{diagramItems.length}</strong> /{' '}
							{endQuestionNumber - startQuestionNumber + 1}
						</p>
						{diagramItems.length === 0 && (
							<p className="text-amber-600 flex items-center gap-1">
								<span className="w-2 h-2 bg-amber-600 rounded-full animate-pulse" />
								{t('Belgilarni joylashtiring')}
							</p>
						)}
					</div>
				</div>
			)}

			{!organizationId && (
				<p className="text-sm text-red-500">{t('Organization ID topilmadi')}</p>
			)}
		</div>
	);
}
