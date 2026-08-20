import {
	handleApiError,
	PermissionAction,
	PermissionType,
	useFormControllerUpdateOne,
} from '@esm-front/shared';
import { useLocale } from '@esm-front/shared/hooks';
import {
	Button,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
	EllipsesText,
	cn,
} from '@esm-front/shared-ui';
import { DynamicFormTypeEnum } from '@esm-front/shared/enum';
import type { FormResponse } from '@esm-front/shared/types';
import { SHARED_DYNAMIC_FORM_CONTENT_TEMPLATE } from '@esm-front/shared/variables';
import { formatDistance } from 'date-fns';
import {
	ArrowUpRight,
	Eye,
	FilePenLine,
	MoreHorizontal,
	Send,
	Trash2Icon,
} from 'lucide-react';
import type React from 'react';
import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import PermissionChecker from '../../../../components/permission-handler/permissionChecker';
import { useDeleteFormById } from '../../hooks/use-delete-form-by-id';
import { generateLinearGradient } from '../../utils/generate-liner-gradient';

interface FormCardProps {
	readonly form: FormResponse;
}

function hashString(value: string): number {
	let hash = 0;
	for (let i = 0; i < value.length; i++) {
		hash = (hash << 5) - hash + value.charCodeAt(i);
		hash |= 0;
	}
	return Math.abs(hash);
}

function gradientForId(id: string): string {
	const seed = hashString(id);
	const hue1 = seed % 360;
	const hue2 = (hue1 + 48) % 360;
	return generateLinearGradient('135deg', [
		`hsl(${hue1} 58% 64%)`,
		`hsl(${hue2} 62% 48%)`,
	]);
}

const FormCard: React.FC<FormCardProps> = memo(function FormCard({ form }) {
	const navigate = useNavigate();
	const { t } = useTranslation();
	const { currentLocale } = useLocale();
	const { handleDeleteById, isLoading } = useDeleteFormById();
	const { mutateAsync, isPending } = useFormControllerUpdateOne();

	const canUpdateForm = PermissionChecker({
		action: PermissionAction.UPDATE,
		type: PermissionType.DYNAMIC_FORM,
	});
	const canDeleteForm = PermissionChecker({
		action: PermissionAction.DELETE,
		type: PermissionType.DYNAMIC_FORM,
	});

	const handleFormAction = (redirectPath: string) => {
		if (form.content === '[]') {
			mutateAsync(
				{
					id: form.id,
					data: {
						...form,
						banner_img: form.banner_img ? form.banner_img.id : undefined,
						content: JSON.stringify(SHARED_DYNAMIC_FORM_CONTENT_TEMPLATE),
					},
				},
				{
					onSuccess: () => navigate(redirectPath),
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			navigate(redirectPath);
		}
	};

	const isStandardForm = form.type === DynamicFormTypeEnum.LEAD_STANDART;
	const isBusy = isLoading || isPending;
	const published = !!form.published;
	const typeLabel = isStandardForm ? t('Standart') : t('Maxsus');

	return (
		<article
			className={cn(
				'group relative flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-background',
				'transition-[border-color,transform,box-shadow] duration-300 ease-out',
				'hover:-translate-y-[2px] hover:border-foreground/30',
				'hover:shadow-[0_1px_2px_rgba(0,0,0,0.04),0_14px_36px_-18px_rgba(0,0,0,0.18)]',
			)}
		>
			{/* BANNER */}
			<button
				type="button"
				onClick={() => handleFormAction(`/dynamic-page-form/forms/${form.id}`)}
				className="relative block h-36 w-full overflow-hidden text-left"
				style={
					form.banner_img?.url ? undefined : { background: gradientForId(form.id) }
				}
				aria-label={form?.name}
			>
				{form.banner_img?.url ? (
					<img
						src={form.banner_img.url}
						alt=""
						loading="lazy"
						className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
					/>
				) : (
					<div
						aria-hidden
						className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:22px_22px]"
					/>
				)}
				<div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />

				<div className="absolute top-3 left-3 inline-flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.24em] text-white/90">
					<span aria-hidden className="h-[1px] w-4 bg-white/70" />
					{typeLabel} · No.<span className="text-white">{form.id.slice(0, 6)}</span>
				</div>

				{/* status pill */}
				<div className="absolute bottom-3 left-3">
					<span
						className={cn(
							'inline-flex items-center gap-2 rounded-full border px-2.5 py-1',
							'font-mono text-[9.5px] uppercase tracking-[0.22em] backdrop-blur-sm',
							published
								? 'border-emerald-300/40 bg-emerald-500/20 text-emerald-50'
								: 'border-white/30 bg-black/30 text-white/90',
						)}
					>
						<span
							className={cn(
								'relative inline-flex h-1.5 w-1.5 rounded-full',
								published ? 'bg-emerald-300' : 'bg-white/70',
							)}
						>
							{published && (
								<span className="absolute inset-0 inline-flex h-full w-full animate-ping rounded-full bg-emerald-300/60" />
							)}
						</span>
						{published ? t('Efirda') : t('Qoralama')}
					</span>
				</div>
			</button>

			{/* ACTIONS (absolute over banner) */}
			<div className="absolute top-3 right-3 z-10">
				<DropdownMenu>
					<DropdownMenuTrigger asChild disabled={isBusy}>
						<Button
							size="icon"
							variant="secondary"
							className="h-8 w-8 border-0 bg-white/95 text-neutral-800 shadow-sm backdrop-blur hover:bg-white dark:bg-neutral-900/95 dark:text-neutral-100 dark:hover:bg-neutral-900"
							aria-label={t('Amallar')}
						>
							<MoreHorizontal className="h-4 w-4" />
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end" className="w-48">
						<DropdownMenuItem
							onClick={() => handleFormAction(`/dynamic-page-form/forms/${form.id}`)}
							disabled={isBusy}
						>
							<Eye className="mr-2 h-4 w-4" />
							{t('Hisobot')}
						</DropdownMenuItem>
						{canUpdateForm && (
							<DropdownMenuItem
								onClick={() =>
									handleFormAction(`/dynamic-page-form/builder/${form.id}`)
								}
								disabled={isBusy}
							>
								<FilePenLine className="mr-2 h-4 w-4" />
								{t("Maydonlarni o'zgartirish")}
							</DropdownMenuItem>
						)}
						{!isStandardForm && canDeleteForm && (
							<>
								<DropdownMenuSeparator />
								<DropdownMenuItem
									className="text-destructive focus:text-destructive"
									onClick={() => handleDeleteById({ id: form.id })}
									disabled={isPending}
								>
									<Trash2Icon className="mr-2 h-4 w-4" />
									{t("Shaklni o'chirish")}
								</DropdownMenuItem>
							</>
						)}
					</DropdownMenuContent>
				</DropdownMenu>
			</div>

			{/* BODY */}
			<div className="flex flex-1 flex-col gap-3 px-5 pt-5 pb-4">
				<EllipsesText
					name={form?.name || 'untitled'}
					side="bottom"
					className="font-serif text-[20px] leading-tight tracking-tight"
					align="start"
				/>
				<p
					className={cn(
						'line-clamp-2 text-[13px] leading-relaxed',
						form?.description
							? 'text-muted-foreground'
							: 'italic text-muted-foreground/60',
					)}
				>
					{form?.description || t("Tavsif yo'q")}
				</p>

				<button
					type="button"
					onClick={() => handleFormAction(`/dynamic-page-form/forms/${form.id}`)}
					className={cn(
						'mt-auto inline-flex w-max items-center gap-1.5 self-start',
						'font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground',
						'transition-colors hover:text-foreground',
					)}
				>
					<span>{t('Hisobotga o‘tish')}</span>
					<ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
				</button>
			</div>

			{/* FOOTER */}
			<div className="flex items-center justify-between border-t border-border/60 px-5 py-3">
				<time
					dateTime={form?.created_at}
					className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
				>
					{form?.created_at
						? formatDistance(form.created_at, new Date(), {
								addSuffix: true,
								locale: currentLocale,
							})
						: '—'}
				</time>
				<div className="flex items-center gap-4">
					<span
						className="inline-flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.15em] text-muted-foreground"
						title={t("Ko'rishlar")}
					>
						<Eye className="h-3.5 w-3.5" />
						<span className="font-medium tabular-nums text-foreground/80">
							{form.visits.toLocaleString()}
						</span>
					</span>
					<span
						className="inline-flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.15em] text-muted-foreground"
						title={t('Topshirilganlar')}
					>
						<Send className="h-3.5 w-3.5" />
						<span className="font-medium tabular-nums text-foreground/80">
							{form.submissions.toLocaleString()}
						</span>
					</span>
				</div>
			</div>
		</article>
	);
});

export default FormCard;
