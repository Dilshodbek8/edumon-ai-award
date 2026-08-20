import { useFormatBytes } from '@esm-front/shared/hooks';
import type { TResources } from '@esm-front/shared/types';
import {
	Bookmark,
	BookmarkMinus,
	BookmarkPlus,
	BookOpen,
	Download,
	Edit2,
	ExternalLink,
	FileSpreadsheet,
	FileText,
	FileType2Icon,
	ImageIcon,
	Sparkles,
	Trash2,
	User2,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib';
import { Badge } from '../badge';
import { Button } from '../button';
import { Skeleton } from '../skeleton';
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '../tooltip';

interface ResourceCardProps {
	resource: TResources;
	imageCache: Map<string, string>;
	onUpdate?: (id: string) => void;
	onDelete?: (id: string) => void;
	onLink?: (id: string) => void;
	onUnlink?: (linkId: string) => void;
	isLinked?: boolean;
	linkId?: string;
	resourceLinkActive?: boolean;
	showActions?: boolean;
	previewHeight?: string;
	className?: string;
	onResourceClick?: (id: string) => void;
	logoPreviewURL?: string;
}

const wordMimeTypes = [
	'application/msword',
	'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const excelMimeTypes = [
	'application/vnd.ms-excel',
	'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];

const pdfMimeTypes = ['application/pdf'];
const textMimeTypes = ['text/plain'];

const isImageFile = (mimeType: string): boolean =>
	mimeType.trim().toLowerCase().startsWith('image/');

const getFileTypeInfo = (mimeType: string) => {
	const normalized = mimeType.trim().toLowerCase();

	if (isImageFile(normalized))
		return { icon: ImageIcon, accent: 'emerald', label: 'IMG' };
	if (wordMimeTypes.includes(normalized))
		return { icon: FileType2Icon, accent: 'blue', label: 'DOC' };
	if (excelMimeTypes.includes(normalized))
		return { icon: FileSpreadsheet, accent: 'green', label: 'XLS' };
	if (pdfMimeTypes.includes(normalized))
		return { icon: FileText, accent: 'red', label: 'PDF' };
	if (textMimeTypes.includes(normalized) || normalized.startsWith('text/'))
		return { icon: FileText, accent: 'amber', label: 'TXT' };

	return { icon: FileText, accent: 'slate', label: 'FILE' };
};

const accentMap: Record<string, { bg: string; text: string; border: string; dot: string }> = {
	emerald: {
		bg: 'bg-emerald-50 dark:bg-emerald-950/40',
		text: 'text-emerald-600 dark:text-emerald-400',
		border: 'border-emerald-200 dark:border-emerald-800',
		dot: 'bg-emerald-500',
	},
	blue: {
		bg: 'bg-blue-50 dark:bg-blue-950/40',
		text: 'text-blue-600 dark:text-blue-400',
		border: 'border-blue-200 dark:border-blue-800',
		dot: 'bg-blue-500',
	},
	green: {
		bg: 'bg-green-50 dark:bg-green-950/40',
		text: 'text-green-600 dark:text-green-400',
		border: 'border-green-200 dark:border-green-800',
		dot: 'bg-green-500',
	},
	red: {
		bg: 'bg-red-50 dark:bg-red-950/40',
		text: 'text-red-600 dark:text-red-400',
		border: 'border-red-200 dark:border-red-800',
		dot: 'bg-red-500',
	},
	amber: {
		bg: 'bg-amber-50 dark:bg-amber-950/40',
		text: 'text-amber-600 dark:text-amber-400',
		border: 'border-amber-200 dark:border-amber-800',
		dot: 'bg-amber-500',
	},
	slate: {
		bg: 'bg-slate-50 dark:bg-slate-900/40',
		text: 'text-slate-600 dark:text-slate-400',
		border: 'border-slate-200 dark:border-slate-700',
		dot: 'bg-slate-500',
	},
};

const ResourceCover = ({
	resource,
	imageCache,
	previewHeight = 'h-52',
	logoPreviewURL,
	resourceLinkActive = true,
}: {
	resource: TResources;
	imageCache: Map<string, string>;
	previewHeight?: string;
	logoPreviewURL?: string;
	resourceLinkActive?: boolean;
}) => {
	const [imageLoading, setImageLoading] = useState(true);
	const [imageError, setImageError] = useState(false);
	const { t } = useTranslation();

	const fileUrl = resource.file?.id ? imageCache.get(resource.file.id) : undefined;
	const mimeType = resource.file?.mime_type;

	// Cover image from logo or image file
	const coverUrl = logoPreviewURL || (mimeType && isImageFile(mimeType) ? fileUrl : undefined);

	if (coverUrl && !imageError) {
		return (
			<div className={cn('relative overflow-hidden', previewHeight)}>
				{imageLoading && <Skeleton className={cn('absolute inset-0')} />}
				<img
					src={coverUrl}
					alt={resource.name}
					className={cn(
						'w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]',
						imageLoading ? 'opacity-0' : 'opacity-100',
					)}
					onLoad={() => setImageLoading(false)}
					onError={() => {
						setImageError(true);
						setImageLoading(false);
					}}
				/>
				<div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

				{resourceLinkActive && fileUrl && (
					<div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 bg-black/30 backdrop-blur-[2px]">
						<Button
							type="button"
							size="sm"
							onClick={(e) => {
								e.stopPropagation();
								window.open(fileUrl, '_blank', 'noopener,noreferrer');
							}}
							className="bg-white text-black hover:bg-white/90 shadow-xl"
						>
							<ExternalLink className="h-3.5 w-3.5 mr-1.5" />
							{t('Ochish')}
						</Button>
					</div>
				)}
			</div>
		);
	}

	// Abstract cover for non-image files
	const fileInfo = mimeType ? getFileTypeInfo(mimeType) : null;
	const colors = fileInfo ? accentMap[fileInfo.accent] : accentMap.slate;
	const FileIcon = fileInfo?.icon || BookOpen;

	return (
		<div
			className={cn(
				'relative overflow-hidden flex items-center justify-center',
				colors.bg,
				previewHeight,
			)}
		>
			{/* Decorative pattern */}
			<div className="absolute inset-0 opacity-[0.04] dark:opacity-[0.06]">
				<svg width="100%" height="100%">
					<defs>
						<pattern id={`grid-${resource.id}`} width="24" height="24" patternUnits="userSpaceOnUse">
							<circle cx="1" cy="1" r="1" fill="currentColor" />
						</pattern>
					</defs>
					<rect width="100%" height="100%" fill={`url(#grid-${resource.id})`} />
				</svg>
			</div>

			<div className="relative flex flex-col items-center gap-3">
				<div className={cn(
					'p-4 rounded-2xl border transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3',
					colors.bg,
					colors.border,
				)}>
					<FileIcon className={cn('h-8 w-8', colors.text)} />
				</div>
				<span className={cn(
					'text-[11px] font-bold tracking-widest uppercase',
					colors.text,
				)}>
					{fileInfo?.label || 'FILE'}
				</span>
			</div>

			{resourceLinkActive && fileUrl && (
				<div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 bg-black/10 dark:bg-black/20 backdrop-blur-[2px]">
					<Button
						type="button"
						size="sm"
						variant="secondary"
						onClick={(e) => {
							e.stopPropagation();
							window.open(fileUrl, '_blank', 'noopener,noreferrer');
						}}
						className="shadow-lg"
					>
						<ExternalLink className="h-3.5 w-3.5 mr-1.5" />
						{t('Ochish')}
					</Button>
				</div>
			)}
		</div>
	);
};

export const ResourceCardSkeleton = ({
	previewHeight = 'h-52',
	className = '',
}: { previewHeight?: string; className?: string }) => {
	return (
		<div
			className={cn(
				'flex flex-col overflow-hidden rounded-xl border bg-card',
				className,
			)}
		>
			<Skeleton className={cn('w-full', previewHeight)} />
			<div className="flex flex-col flex-1 p-3.5 gap-2.5">
				<Skeleton className="h-4 w-3/4" />
				<Skeleton className="h-3 w-1/2" />
				<div className="mt-auto flex items-center justify-between pt-2.5 border-t border-border/40">
					<div className="flex items-center gap-2">
						<Skeleton className="h-4 w-10 rounded" />
						<Skeleton className="h-3 w-12" />
					</div>
				</div>
			</div>
		</div>
	);
};

export const ResourceCard = ({
	resource,
	onUpdate,
	onDelete,
	onLink,
	onUnlink,
	isLinked = false,
	linkId,
	imageCache,
	resourceLinkActive = true,
	showActions = true,
	previewHeight = 'h-52',
	className = '',
	logoPreviewURL,
	onResourceClick,
}: ResourceCardProps) => {
	const hasActions = showActions && (onUpdate || onDelete || onLink || onUnlink);
	const fileBytes = useFormatBytes(resource.file?.size);
	const { t } = useTranslation();

	const mimeType = resource.file?.mime_type;
	const fileInfo = mimeType ? getFileTypeInfo(mimeType) : null;
	const colors = fileInfo ? accentMap[fileInfo.accent] : accentMap.slate;

	return (
		<div
			onClick={() => onResourceClick?.(resource.id)}
			className={cn(
				'group relative flex flex-col overflow-hidden rounded-xl border bg-card transition-all duration-300',
				'hover:shadow-lg hover:shadow-black/[0.04] dark:hover:shadow-black/20 hover:border-border/80',
				onResourceClick && 'cursor-pointer',
				className,
			)}
		>
			{/* Action buttons */}
			{hasActions && (
				<div className="absolute top-2.5 right-2.5 z-20 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0">
					{onUpdate && (
						<TooltipProvider delayDuration={0}>
							<Tooltip>
								<TooltipTrigger asChild>
									<Button
										type="button"
										variant="secondary"
										size="icon"
										onClick={(e) => {
											e.stopPropagation();
											onUpdate(resource.id);
										}}
										className="h-7 w-7 rounded-lg bg-white/90 hover:bg-white dark:bg-gray-900/90 dark:hover:bg-gray-900 shadow-md backdrop-blur-sm border-0"
									>
										<Edit2 className="h-3.5 w-3.5" />
									</Button>
								</TooltipTrigger>
								<TooltipContent side="bottom" className="text-xs">
									{t('Tahrirlash')}
								</TooltipContent>
							</Tooltip>
						</TooltipProvider>
					)}
					{onDelete && (
						<TooltipProvider delayDuration={0}>
							<Tooltip>
								<TooltipTrigger asChild>
									<Button
										type="button"
										variant="secondary"
										size="icon"
										onClick={(e) => {
											e.stopPropagation();
											onDelete(resource.id);
										}}
										className="h-7 w-7 rounded-lg bg-white/90 hover:bg-red-50 hover:text-red-600 dark:bg-gray-900/90 dark:hover:bg-red-950 dark:hover:text-red-400 shadow-md backdrop-blur-sm border-0"
									>
										<Trash2 className="h-3.5 w-3.5" />
									</Button>
								</TooltipTrigger>
								<TooltipContent side="bottom" className="text-xs">
									{t("O'chirish")}
								</TooltipContent>
							</Tooltip>
						</TooltipProvider>
					)}
					{onLink && !isLinked && (
						<TooltipProvider delayDuration={0}>
							<Tooltip>
								<TooltipTrigger asChild>
									<Button
										type="button"
										variant="secondary"
										size="icon"
										onClick={(e) => {
											e.stopPropagation();
											onLink(resource.id);
										}}
										className="h-7 w-7 rounded-lg bg-white/90 hover:bg-emerald-50 hover:text-emerald-600 dark:bg-gray-900/90 dark:hover:bg-emerald-950 dark:hover:text-emerald-400 shadow-md backdrop-blur-sm border-0"
									>
										<BookmarkPlus className="h-3.5 w-3.5" />
									</Button>
								</TooltipTrigger>
								<TooltipContent side="bottom" className="text-xs">
									{t("Kutubxonaga qo'shish")}
								</TooltipContent>
							</Tooltip>
						</TooltipProvider>
					)}
					{onUnlink && isLinked && linkId && (
						<TooltipProvider delayDuration={0}>
							<Tooltip>
								<TooltipTrigger asChild>
									<Button
										type="button"
										variant="secondary"
										size="icon"
										onClick={(e) => {
											e.stopPropagation();
											onUnlink(linkId);
										}}
										className="h-7 w-7 rounded-lg bg-white/90 hover:bg-orange-50 hover:text-orange-600 dark:bg-gray-900/90 dark:hover:bg-orange-950 dark:hover:text-orange-400 shadow-md backdrop-blur-sm border-0"
									>
										<BookmarkMinus className="h-3.5 w-3.5" />
									</Button>
								</TooltipTrigger>
								<TooltipContent side="bottom" className="text-xs">
									{t("Kutubxonadan olib tashlash")}
								</TooltipContent>
							</Tooltip>
						</TooltipProvider>
					)}
				</div>
			)}

			{/* Cover */}
			<ResourceCover
				resource={resource}
				imageCache={imageCache}
				previewHeight={previewHeight}
				resourceLinkActive={resourceLinkActive}
				logoPreviewURL={logoPreviewURL}
			/>

			{/* Content */}
			<div className="flex flex-col flex-1 p-3.5 gap-2.5">
				<h3 className="font-semibold text-sm leading-snug line-clamp-2 text-foreground break-words">
					{resource.name}
				</h3>

				{resource.author && (
					<div className="flex items-center gap-1.5 text-muted-foreground">
						<User2 className="h-3 w-3 shrink-0" />
						<span className="text-xs truncate">{resource.author}</span>
					</div>
				)}

				{/* Footer meta */}
				<div className="mt-auto flex items-center justify-between pt-2.5 border-t border-border/40">
					<div className="flex items-center gap-2">
						{fileInfo && (
							<span className={cn(
								'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold tracking-wide',
								colors.bg,
								colors.text,
							)}>
								<span className={cn('w-1 h-1 rounded-full', colors.dot)} />
								{fileInfo.label}
							</span>
						)}
						{fileBytes && (
							<span className="text-[11px] text-muted-foreground">{fileBytes}</span>
						)}
					</div>

					<div className="flex items-center gap-1">
						{isLinked && (
							<Bookmark className="h-3 w-3 text-emerald-500 fill-emerald-500" />
						)}
						{resource.is_downloadable && (
							<Download className="h-3 w-3 text-muted-foreground/60" />
						)}
						{resource.make_ai_readable && (
							<Sparkles className="h-3 w-3 text-amber-500/70" />
						)}
					</div>
				</div>
			</div>
		</div>
	);
};
