import {
	type PaginatedProductRequestResponseDto,
	type ProductRequestWithRelationsResponseDto,
	useProductRequestControllerGetResource,
} from '@esm-front/shared';
import { useFileUrl, usePagination } from '@esm-front/shared/hooks';
import { ProductRequestStatusEnum } from '@esm-front/shared/enum';
import {
	formatDateLocal,
	formatNumberWithSpace,
} from '@esm-front/shared/utils';
import {
	Button,
	Pagination,
	ProductCardSkeleton,
	ScrollArea,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
	cn,
} from '@esm-front/shared-ui';
import {
	CoinsIcon,
	ListFilterIcon,
	ShoppingBag,
	Trash2Icon,
	XIcon,
} from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import { type FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStudentStore } from '../../../store/student-store';
import { useDeleteRequests } from '../_hooks/useDeleteRequest';
import { STATUS_TONE } from '../utils/status-tones';
import { RequestsEmptyPlaceholder } from './requests-empty-placeholder';

// Filter pills for each lifecycle state the student might see.
const FILTER_STATUSES: ProductRequestStatusEnum[] = [
	ProductRequestStatusEnum.IN_PROCESS,
	ProductRequestStatusEnum.ACCEPTED,
	ProductRequestStatusEnum.DELIVERED,
	ProductRequestStatusEnum.REJECTED,
];

export const ProductsRightSidebar = () => {
	const { t } = useTranslation();
	const { studentData } = useStudentStore();

	const { page, take } = usePagination();
	const [status, setStatus] = useQueryState('status', parseAsString);

	const productRequestParams = {
		branch_id: studentData?.active_branch_id!,
		student_id: studentData?.student_id!,
		take,
		page,
		status: status as ProductRequestStatusEnum,
	};

	const { data, isLoading } =
		useProductRequestControllerGetResource<PaginatedProductRequestResponseDto>(
			productRequestParams,
			{
				query: {
					queryKey: ['product-request', productRequestParams],
					enabled: !!studentData?.student_id && !!studentData?.active_branch_id,
				},
			},
		);

	const total = data?.meta?.total ?? 0;
	const hasActiveFilter = Boolean(status);

	return (
		<aside className="w-full max-w-full overflow-hidden rounded-2xl border border-border/60 bg-background shadow-sm md:h-[calc(100vh-200px)] md:max-w-md">
			<div className="flex h-full flex-col">
				<header className="border-border/60 border-b bg-layout-background/60 px-4 py-4">
					<div className="mb-3 flex items-center justify-between gap-2">
						<div className="flex items-center gap-2">
							<span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
								<ShoppingBag className="h-4 w-4" />
							</span>
							<div>
								<h2 className="font-medium text-sm leading-tight tracking-tight md:text-base">
									{t("So'rovlar ro'yxati")}
								</h2>
								<p className="font-mono text-[11px] text-muted-foreground tabular-nums">
									{total} {t("ta so'rov")}
								</p>
							</div>
						</div>
						{hasActiveFilter && (
							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={() => setStatus(null)}
								className="h-7 gap-1 rounded-full px-2 text-[11px] text-muted-foreground hover:text-foreground"
							>
								<XIcon className="h-3 w-3" />
								{t('Filterni tozalash')}
							</Button>
						)}
					</div>
					<StatusFilterPills value={status} onChange={(v) => setStatus(v)} />
				</header>

				<div className="flex-1 overflow-hidden">
					{isLoading ? (
						<div className="space-y-3 p-4">
							<ProductCardSkeleton className="w-full" />
							<ProductCardSkeleton className="w-full" />
						</div>
					) : total === 0 ? (
						<RequestsEmptyPlaceholder hasFilter={hasActiveFilter} />
					) : (
						<ScrollArea className="h-full">
							<div className="flex flex-col gap-2 p-4">
								{data?.data?.map((element) => (
									<ProductRequestItem element={element} key={element?.id} />
								))}
							</div>
						</ScrollArea>
					)}
				</div>

				{total > 0 && (
					<div className="border-border/60 border-t bg-layout-background/60 px-2 py-2">
						<Pagination dataPerPage={['5', '10', '25', '50']} total={total} />
					</div>
				)}
			</div>
		</aside>
	);
};

// — Compact pill row replacing the dropdown filter. Horizontally scrollable
// when there's overflow so all five statuses stay reachable on narrow sidebars.
const StatusFilterPills: FC<{
	value: string | null;
	onChange: (v: string | null) => void;
}> = ({ value, onChange }) => {
	const { t } = useTranslation();

	return (
		<div className="-mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
			<button
				type="button"
				onClick={() => onChange(null)}
				className={cn(
					'shrink-0 rounded-full px-3 py-1 text-[11px] font-medium transition-colors',
					!value
						? 'bg-foreground text-background'
						: 'bg-muted/60 text-muted-foreground hover:bg-muted',
				)}
			>
				<ListFilterIcon className="-ml-0.5 mr-1 inline h-3 w-3" />
				{t('Barchasi')}
			</button>
			{FILTER_STATUSES.map((s) => {
				const tone = STATUS_TONE[s];
				const isActive = value === s;
				return (
					<Tooltip key={s} delayDuration={200}>
						<TooltipTrigger asChild>
							<button
								type="button"
								onClick={() => onChange(s)}
								aria-pressed={isActive}
								className={cn(
									'inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition-all',
									isActive
										? cn(tone.softBg, tone.textClass, 'ring-1 ring-inset', tone.ringClass)
										: 'bg-muted/60 text-muted-foreground hover:bg-muted',
								)}
							>
								<span className={cn('h-1.5 w-1.5 rounded-full', tone.dotClass)} />
								{tone.label(t)}
							</button>
						</TooltipTrigger>
						<TooltipContent side="bottom" sideOffset={6} className="max-w-[220px]">
							{tone.description(t)}
						</TooltipContent>
					</Tooltip>
				);
			})}
		</div>
	);
};

// — Request card. Image thumbnail + meta + status + rejection note + cancel action.
const ProductRequestItem: FC<{
	element: ProductRequestWithRelationsResponseDto;
}> = ({ element }) => {
	const { t } = useTranslation();
	const [loadingRequest, setLoadingRequest] = useState<string | null>(null);
	const { handleDeleteRequest } = useDeleteRequests({ setLoadingRequest });

	const productWithImage = element?.product as
		| (typeof element.product & { image?: { id?: string; url?: string } })
		| undefined;
	const { url: imageURL } = useFileUrl({
		file: productWithImage?.image,
		fileId: element?.product?.image_id,
	});

	const status = element.status as ProductRequestStatusEnum;
	const tone = STATUS_TONE[status];
	const isInProcess = status === ProductRequestStatusEnum.IN_PROCESS;
	const isRejected = status === ProductRequestStatusEnum.REJECTED;
	const StatusIcon = tone?.icon;

	return (
		<article
			className={cn(
				'group relative overflow-hidden rounded-xl border border-border/60 bg-background p-3 transition-all hover:border-border hover:shadow-sm',
			)}
		>
			<div className="flex items-start gap-3">
				<div className="relative shrink-0">
					<div
						aria-hidden
						className={cn(
							'absolute inset-0 rounded-lg blur-md opacity-60',
							tone?.softBg,
						)}
					/>
					<div className="relative grid h-16 w-16 place-items-center overflow-hidden rounded-lg bg-layout-background ring-1 ring-inset ring-border/60">
						{imageURL ? (
							<img
								src={imageURL}
								alt={element.product?.title ?? ''}
								loading="lazy"
								className="h-full w-full object-cover"
							/>
						) : (
							<ShoppingBag className="h-6 w-6 text-muted-foreground/60" />
						)}
					</div>
				</div>

				<div className="min-w-0 flex-1">
					<h3 className="line-clamp-1 font-medium text-foreground text-sm leading-tight">
						{element.product?.title}
					</h3>
					<div className="mt-1 flex items-baseline gap-1.5">
						<span className="font-mono font-semibold text-foreground text-sm tabular-nums">
							{formatNumberWithSpace(element.product?.cost_coin ?? 0)}
						</span>
						<span className="inline-flex items-center gap-0.5 font-medium text-[10px] text-muted-foreground uppercase tracking-wide">
							<CoinsIcon className="h-2.5 w-2.5" />
							{t('coin')}
						</span>
					</div>
					{element.created_at && (
						<p className="mt-1 font-mono text-[10px] text-muted-foreground tabular-nums">
							{formatDateLocal(element.created_at)}
						</p>
					)}
				</div>

				{tone && (
					<span
						className={cn(
							'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 font-medium text-[10px] ring-1 ring-inset',
							tone.softBg,
							tone.textClass,
							tone.ringClass,
						)}
					>
						<span className="relative flex h-1.5 w-1.5">
							{tone.pulse && (
								<span
									className={cn(
										'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75',
										tone.dotClass,
									)}
								/>
							)}
							<span
								className={cn(
									'relative inline-flex h-1.5 w-1.5 rounded-full',
									tone.dotClass,
								)}
							/>
						</span>
						{tone.label(t)}
					</span>
				)}
			</div>

			{isRejected && element.note && (
				<div
					className={cn(
						'mt-3 flex items-start gap-2 rounded-lg px-3 py-2 text-xs ring-1 ring-inset',
						tone.softBg,
						tone.textClass,
						tone.ringClass,
					)}
				>
					{StatusIcon && <StatusIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />}
					<p className="flex-1 leading-snug">{element.note}</p>
				</div>
			)}

			{isInProcess && (
				<div className="mt-3 flex items-center justify-end">
					<Button
						type="button"
						variant="ghost"
						size="sm"
						loading={loadingRequest === element.id}
						onClick={() => handleDeleteRequest(element.id)}
						className="h-7 gap-1 rounded-full px-2.5 text-[11px] text-muted-foreground hover:bg-rose-500/10 hover:text-rose-600"
					>
						<Trash2Icon className="h-3 w-3" />
						{t('Bekor qilish')}
					</Button>
				</div>
			)}
		</article>
	);
};
