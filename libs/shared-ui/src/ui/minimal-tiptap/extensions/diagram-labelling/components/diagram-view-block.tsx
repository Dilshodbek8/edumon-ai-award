import { NodeViewWrapper } from '@tiptap/react';
import type { NodeViewProps } from '@tiptap/react';
import { useState, useRef, useCallback } from 'react';
import { Button } from '../../../../button';
import { X, Plus, Trash2 } from 'lucide-react';
import type { DiagramItem } from '../diagram-labelling';

export const DiagramViewBlock = ({
	node,
	updateAttributes,
	deleteNode,
}: NodeViewProps) => {
	const {
		src,
		diagramItems = [],
		startQuestionNumber,
		endQuestionNumber,
	} = node.attrs;
	const [isEditMode, setIsEditMode] = useState(true);
	const [imageDimensions, setImageDimensions] = useState({
		width: 0,
		height: 0,
	});
	const imageRef = useRef<HTMLImageElement>(null);
	const containerRef = useRef<HTMLDivElement>(null);

	// Calculate available question numbers
	const usedNumbers = (diagramItems as DiagramItem[]).map(
		(item) => item.questionNumber,
	);
	const totalSlots = endQuestionNumber - startQuestionNumber + 1;
	const availableSlots = totalSlots - usedNumbers.length;

	// Handle image click to add marker
	const handleImageClick = useCallback(
		(e: React.MouseEvent<HTMLImageElement>) => {
			if (!imageRef.current || !isEditMode) return;
			if (availableSlots <= 0) {
				alert(
					`Maximum ${totalSlots} markers allowed (Questions ${startQuestionNumber}-${endQuestionNumber})`,
				);
				return;
			}

			const rect = imageRef.current.getBoundingClientRect();
			const x = (e.clientX - rect.left) / rect.width;
			const y = (e.clientY - rect.top) / rect.height;

			// Find next available question number
			let nextNumber = startQuestionNumber;
			for (let i = startQuestionNumber; i <= endQuestionNumber; i++) {
				if (!usedNumbers.includes(i)) {
					nextNumber = i;
					break;
				}
			}

			const newItem: DiagramItem = {
				id: null,
				questionNumber: nextNumber,
				x: Math.max(0, Math.min(1, x)),
				y: Math.max(0, Math.min(1, y)),
				width: 0.15,
			};

			const updatedItems = [...diagramItems, newItem];
			updateAttributes({ diagramItems: updatedItems });
		},
		[
			diagramItems,
			isEditMode,
			availableSlots,
			startQuestionNumber,
			endQuestionNumber,
			totalSlots,
			updateAttributes,
			usedNumbers,
		],
	);

	// Remove marker
	const handleRemoveItem = useCallback(
		(questionNumber: number) => {
			const updatedItems = diagramItems.filter(
				(item: DiagramItem) => item.questionNumber !== questionNumber,
			);
			updateAttributes({ diagramItems: updatedItems });
		},
		[diagramItems, updateAttributes],
	);

	// Handle image load
	const handleImageLoad = () => {
		if (imageRef.current) {
			setImageDimensions({
				width: imageRef.current.naturalWidth,
				height: imageRef.current.naturalHeight,
			});
		}
	};

	return (
		<NodeViewWrapper className="diagram-labelling-wrapper">
			<div
				ref={containerRef}
				className="relative my-4 rounded-lg border-2 border-blue-300 bg-white p-4"
			>
				{/* Control Bar */}
				<div className="mb-3 flex items-center justify-between">
					<div className="flex items-center gap-2">
						<span className="text-sm font-medium text-gray-700">
							Diagram Labelling (Q{startQuestionNumber}-{endQuestionNumber})
						</span>
						<span className="text-xs text-gray-500">
							{diagramItems.length}/{totalSlots} markers placed
						</span>
					</div>
					<div className="flex items-center gap-2">
						<Button
							type="button"
							size="sm"
							variant={isEditMode ? 'default' : 'outline'}
							onClick={() => setIsEditMode(!isEditMode)}
						>
							{isEditMode ? 'Preview' : 'Edit'}
						</Button>
						<Button type="button" size="sm" variant="ghost" onClick={deleteNode}>
							<Trash2 className="h-4 w-4" />
						</Button>
					</div>
				</div>

				{/* Diagram Image with Markers */}
				<div className="relative">
					<img
						ref={imageRef}
						src={src}
						alt="Diagram"
						onLoad={handleImageLoad}
						onClick={handleImageClick}
						className={`max-w-full rounded ${isEditMode ? 'cursor-crosshair' : ''}`}
						style={{ maxHeight: '600px', display: 'block', margin: '0 auto' }}
					/>

					{/* Render markers */}
					{diagramItems.map((item: DiagramItem) => (
						<div
							key={item.questionNumber}
							className="absolute flex items-center justify-center"
							style={{
								left: `${item.x * 100}%`,
								top: `${item.y * 100}%`,
								transform: 'translate(-50%, -50%)',
								pointerEvents: isEditMode ? 'auto' : 'none',
							}}
						>
							<div className="relative">
								<div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-red-500 text-sm font-bold text-white shadow-lg">
									{item.questionNumber}
								</div>
								{isEditMode && (
									<button
										type="button"
										onClick={(e) => {
											e.stopPropagation();
											handleRemoveItem(item.questionNumber);
										}}
										className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border border-white bg-red-600 text-white hover:bg-red-700"
									>
										<X className="h-3 w-3" />
									</button>
								)}
							</div>
						</div>
					))}
				</div>

				{/* Instructions */}
				{isEditMode && (
					<div className="mt-3 flex items-center gap-1 rounded bg-blue-50 p-2 text-xs text-gray-600">
						<Plus className="h-3 w-3" />
						Click on the diagram to place input field markers for questions{' '}
						{startQuestionNumber}-{endQuestionNumber}.
						{availableSlots > 0
							? ` (${availableSlots} remaining)`
							: ' All markers placed!'}
					</div>
				)}

				{/* Marker List */}
				{diagramItems.length > 0 && (
					<div className="mt-3 rounded bg-gray-50 p-3">
						<p className="mb-2 text-sm font-medium">Placed Markers:</p>
						<div className="flex flex-wrap gap-2">
							{[...diagramItems]
								.sort(
									(a: DiagramItem, b: DiagramItem) =>
										a.questionNumber - b.questionNumber,
								)
								.map((item: DiagramItem) => (
									<div
										key={item.questionNumber}
										className="flex items-center gap-2 rounded bg-blue-100 px-3 py-1 text-sm"
									>
										<span className="font-medium">Q{item.questionNumber}</span>
										<span className="text-xs text-gray-600">
											({(item.x * 100).toFixed(1)}%, {(item.y * 100).toFixed(1)}%)
										</span>
										{isEditMode && (
											<button
												type="button"
												onClick={() => handleRemoveItem(item.questionNumber)}
												className="text-red-600 hover:text-red-700"
											>
												<X className="h-3 w-3" />
											</button>
										)}
									</div>
								))}
						</div>
					</div>
				)}
			</div>
		</NodeViewWrapper>
	);
};
