import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react';
import {
	ArrowLeftIcon,
	ArrowRightIcon,
	DownloadIcon,
	EyeIcon,
	Trash2Icon,
} from 'lucide-react';
import { nanoid } from 'nanoid';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../../../../lib/utils';
import { ActionButton } from '../../../components/action-button';
import type { ElementDimensions } from '../hooks/use-drag-resize';
import { useDragResize } from '../hooks/use-drag-resize';
import { useImageActions } from '../hooks/use-image-actions';
import type { UploadReturnType } from '../image';
import { ResizeHandle } from './resize-handle';

const MAX_HEIGHT = 450;
const MIN_HEIGHT = 300;
const MIN_WIDTH = 300;

const SIZE_PRESETS = {
	small: { width: 300, height: 300 },
	medium: { width: 450, height: 450 },
};

interface ImageState {
	src: string;
	isServerUploading: boolean;
	imageLoaded: boolean;
	isZoomed: boolean;
	error: boolean;
	naturalSize: ElementDimensions;
}

const normalizeUploadResponse = (res: UploadReturnType) => ({
	src: typeof res === 'string' ? res : res.src,
	id: typeof res === 'string' ? nanoid() : res.id,
});

interface ImageViewBlockComponentProps extends NodeViewProps {}

const ImageViewBlockComponent: React.FC<ImageViewBlockComponentProps> = ({
	editor,
	node,
	selected,
	updateAttributes,
}) => {
	const {
		src: initialSrc,
		width: initialWidth,
		height: initialHeight,
	} = node.attrs;

	const readOnly = editor?.options?.editable === false;

	const [imageState, setImageState] = React.useState<ImageState>({
		src: initialSrc,
		isServerUploading: false,
		imageLoaded: false,
		isZoomed: false,
		error: false,
		naturalSize: { width: initialWidth, height: initialHeight },
	});

	const containerRef = React.useRef<HTMLDivElement>(null);
	const [activeResizeHandle, setActiveResizeHandle] = React.useState<
		'left' | 'right' | null
	>(null);

	const onDimensionsChange = React.useCallback(
		({ width, height }: ElementDimensions) => {
			updateAttributes({ width, height });
		},
		[updateAttributes],
	);

	const aspectRatio =
		imageState.naturalSize.width / imageState.naturalSize.height;
	const maxWidth = MAX_HEIGHT * aspectRatio;
	const containerMaxWidth = containerRef.current
		? Number.parseFloat(
				getComputedStyle(containerRef.current).getPropertyValue('--editor-width'),
			)
		: Number.POSITIVE_INFINITY;

	const { onView, onDownload, onRemove } = useImageActions({
		editor,
		node,
		src: imageState.src,
		onViewClick: (isZoomed) => setImageState((prev) => ({ ...prev, isZoomed })),
	});

	const {
		currentWidth,
		currentHeight,
		updateDimensions,
		initiateResize,
		isResizing,
	} = useDragResize({
		initialWidth: initialWidth ?? imageState.naturalSize.width,
		initialHeight: initialHeight ?? imageState.naturalSize.height,
		contentWidth: imageState.naturalSize.width,
		contentHeight: imageState.naturalSize.height,
		gridInterval: 0.1,
		onDimensionsChange,
		minWidth: MIN_WIDTH,
		minHeight: MIN_HEIGHT,
		maxWidth: containerMaxWidth > 0 ? containerMaxWidth : maxWidth,
	});

	const handleImageLoad = React.useCallback(
		(ev: React.SyntheticEvent<HTMLImageElement>) => {
			const img = ev.target as HTMLImageElement;
			const newNaturalSize = {
				width: img.naturalWidth,
				height: img.naturalHeight,
			};
			setImageState((prev) => ({
				...prev,
				naturalSize: newNaturalSize,
				imageLoaded: true,
			}));
			updateAttributes({
				width: img.width || newNaturalSize.width,
				height: img.height || newNaturalSize.height,
				alt: img.alt,
				title: img.title,
				id: img.id,
				align: node.attrs.align,
			});
		},
		[updateAttributes, node.attrs.align],
	);

	const handleImageError = React.useCallback(() => {
		setImageState((prev) => ({ ...prev, error: true, imageLoaded: true }));
	}, []);

	// Resize handlers
	const handleResizeStart = React.useCallback(
		(direction: 'left' | 'right') =>
			(event: React.PointerEvent<HTMLDivElement>) => {
				setActiveResizeHandle(direction);
				initiateResize(direction)(event);
			},
		[initiateResize],
	);

	const handleResizeEnd = React.useCallback(() => {
		setActiveResizeHandle(null);
	}, []);

	React.useEffect(() => {
		if (!isResizing) {
			handleResizeEnd();
		}
	}, [isResizing, handleResizeEnd]);

	// Alignment and size presets
	const alignLeft = () => updateAttributes({ align: 'left' });
	const alignCenter = () => updateAttributes({ align: 'center' });
	const alignRight = () => updateAttributes({ align: 'right' });

	const setSmallSize = () => {
		const { width, height } = SIZE_PRESETS.small;
		updateAttributes({ width, height });
		updateDimensions({ width, height });
	};

	const setMediumSize = () => {
		const { width, height } = SIZE_PRESETS.medium;
		updateAttributes({ width, height });
		updateDimensions({ width, height });
	};

	const currentAlign = node.attrs.align || 'center';
	const wrapperClassName = cn('relative text-center leading-none', {
		'mx-auto': currentAlign === 'center',
		'mr-auto': currentAlign === 'left',
		'ml-auto': currentAlign === 'right',
	});

	const innerDivClassName = cn(
		'group/node-image relative rounded-md object-contain overflow-hidden',
		{ 'mx-auto': currentAlign === 'center' },
	);

	return (
		<NodeViewWrapper
			ref={containerRef}
			data-drag-handle
			data-align={currentAlign !== 'center' ? currentAlign : undefined}
			className={wrapperClassName}
		>
			<div
				className={innerDivClassName}
				style={{
					maxWidth: `min(${maxWidth}px, 100%)`,
					width: currentWidth,
					maxHeight: MAX_HEIGHT,
					aspectRatio: `${imageState.naturalSize.width} / ${imageState.naturalSize.height}`,
				}}
				title="select for resizing or other actions"
			>
				<div
					className={cn(
						'relative flex h-full  flex-col cursor-pointer items-center gap-2 rounded-lg hover:border-2',
						{
							'outline outline-3 border-2 cursor-default outline-offset-2 outline-primary rounded-lg border-primary':
								selected || isResizing,
						},
					)}
				>
					<div className="h-full contain-paint">
						<div className="relative h-full">
							<img
								className={cn('h-auto object-contain transition-shadow', {
									'opacity-0': !imageState.imageLoaded,
								})}
								style={{
									maxWidth: `min(100%, ${maxWidth}px)`,
									minWidth: `${MIN_WIDTH}px`,
									maxHeight: MAX_HEIGHT,
								}}
								width={currentWidth}
								height={currentHeight}
								src={imageState.src}
								onError={handleImageError}
								onLoad={handleImageLoad}
								alt={node.attrs.alt || 'uploaded-image'}
								id={node.attrs.id}
								data-align={node.attrs.align || 'center'}
							/>

							{editor.isEditable && imageState.imageLoaded && (
								<>
									<ResizeHandle
										onPointerDown={handleResizeStart('left')}
										className={cn('left-1', {
											hidden: isResizing && activeResizeHandle === 'right',
										})}
										isResizing={isResizing && activeResizeHandle === 'left'}
									/>
									<ResizeHandle
										onPointerDown={handleResizeStart('right')}
										className={cn('right-1', {
											hidden: isResizing && activeResizeHandle === 'left',
										})}
										isResizing={isResizing && activeResizeHandle === 'right'}
									/>
								</>
							)}
						</div>
					</div>

					{selected && (
						<ImageActions
							onView={onView}
							onDownload={onDownload}
							onRemove={onRemove}
							onAlignLeft={alignLeft}
							onAlignCenter={alignCenter}
							onAlignRight={alignRight}
							onSizeSmall={setSmallSize}
							onSizeMedium={setMediumSize}
							readOnly={readOnly}
						/>
					)}
				</div>
			</div>
		</NodeViewWrapper>
	);
};

export const ImageViewBlock = React.memo(ImageViewBlockComponent);

interface ImageActionsProps {
	onView: () => void;
	onDownload: () => void;
	onRemove: () => void;
	onAlignLeft: () => void;
	onAlignCenter: () => void;
	onAlignRight: () => void;
	onSizeSmall: () => void;
	onSizeMedium: () => void;
	readOnly?: boolean;
}

const ImageActions: React.FC<ImageActionsProps> = React.memo(
	({
		onView,
		onDownload,
		onRemove,
		onAlignLeft,
		onAlignCenter,
		onAlignRight,
		onSizeSmall,
		onSizeMedium,
		readOnly,
	}) => {
		const { t } = useTranslation();
		return (
			<div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1 rounded-md bg-background border z-10 p-1">
				<ActionButton
					icon={<ArrowLeftIcon className="size-4" />}
					tooltip={t('Align left')}
					action={onAlignLeft}
					disabled={readOnly}
				/>
				<ActionButton
					icon={<span className="text-xs">C</span>}
					tooltip={t('Align center')}
					action={onAlignCenter}
					disabled={readOnly}
				/>
				<ActionButton
					icon={<ArrowRightIcon className="size-4" />}
					tooltip={t('Align right')}
					disabled={readOnly}
					action={onAlignRight}
				/>

				<ActionButton
					icon={<span className="text-xs">S</span>}
					tooltip={t('Small size')}
					action={onSizeSmall}
					disabled={readOnly}
				/>
				<ActionButton
					icon={<span className="text-xs">M</span>}
					tooltip={t('Medium size')}
					action={onSizeMedium}
					disabled={readOnly}
				/>

				<ActionButton
					icon={<EyeIcon className="size-4" />}
					tooltip={t("Ko'rish")}
					action={onView}
				/>
				<ActionButton
					icon={<DownloadIcon className="size-4" />}
					tooltip={t('Yuklab olish')}
					action={onDownload}
				/>
				<ActionButton
					disabled={readOnly}
					icon={<Trash2Icon className="size-4 hover:text-destructive" />}
					tooltip={t("O'chirish")}
					action={onRemove}
				/>
			</div>
		);
	},
);
