import { parseAsString, useQueryState } from 'nuqs';
import {
	handleApiError,
	useTeacherReplacementControllerDeleteSingleTeacherReplacementData,
} from '@esm-front/shared';
import {
	Badge,
	Button,
	Card,
	CardContent,
	EllipsesText,
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
	cn,
	useConfirm,
} from '@esm-front/shared-ui';
import type { TTeacherReplacement } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import { useQueryClient } from '@tanstack/react-query';
import { isPast, isFuture } from 'date-fns';
import { ArrowRight, Calendar, FileText, Pencil, Trash2 } from 'lucide-react';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

interface AssignTeacherCardProps {
	item: TTeacherReplacement;
	setOpen: Dispatch<SetStateAction<boolean>>;
	index?: number;
}

type ReplacementStatus = 'active' | 'upcoming' | 'expired';

function getReplacementStatus(
	fromDate: string,
	toDate: string,
): ReplacementStatus {
	if (isPast(new Date(toDate))) return 'expired';
	if (isFuture(new Date(fromDate))) return 'upcoming';
	return 'active';
}

const statusConfig: Record<
	ReplacementStatus,
	{ label: string; variant: 'default' | 'secondary' | 'outline'; accent: string }
> = {
	active: {
		label: 'Faol',
		variant: 'default',
		accent: 'border-l-emerald-500',
	},
	upcoming: {
		label: 'Kutilmoqda',
		variant: 'secondary',
		accent: 'border-l-amber-500',
	},
	expired: {
		label: 'Tugagan',
		variant: 'outline',
		accent: 'border-l-muted-foreground/30',
	},
};

function getFullName(firstName?: string, lastName?: string): string {
	return `${firstName || ''} ${lastName || ''}`.trim();
}

export const AssignTeacherCard: FC<AssignTeacherCardProps> = (props) => {
	const { setOpen, item, index = 0 } = props;
	const queryClient = useQueryClient();

	const { mutateAsync, isPending } =
		useTeacherReplacementControllerDeleteSingleTeacherReplacementData({
			mutation: {
				onSuccess: () => {
					queryClient.invalidateQueries({
						queryKey: ['teacher-replacement'],
					});
					toast.success(t("Tayinlangan o'qituvchi o'chirildi"));
				},
				onError: (err) => handleApiError(err),
			},
		});

	const [, setTeacherId] = useQueryState('teacher_id', parseAsString);
	const confirm = useConfirm();
	const { t } = useTranslation();

	const status = getReplacementStatus(item.from_date, item.to_date);
	const config = statusConfig[status];
	const isExpired = status === 'expired';

	const handleEdit = () => {
		setOpen(true);
		setTeacherId(item.id);
	};

	function handleDelete(id: string) {
		confirm({
			title: t("Tayinlangan o'qituvchi o'chirish"),
			actionButton: t("O'chirish"),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			cancelButton: t('Bekor qilish'),
			isPending,
		}).then(() => {
			mutateAsync({ id });
		});
	}

	return (
		<Card
			className={cn(
				'group relative overflow-hidden border-l-[3px] transition-all duration-300',
				'hover:shadow-md hover:-translate-y-0.5',
				config.accent,
				isExpired && 'opacity-75 hover:opacity-100',
			)}
			style={{
				animationDelay: `${index * 80}ms`,
				animation: 'fadeInUp 0.4s ease-out both',
			}}
		>
			<CardContent className="p-4">
				{/* Header: Status badge + Actions */}
				<div className="mb-4 flex items-center justify-between">
					<Badge
						variant={config.variant}
						className={cn(
							'text-[11px] font-medium tracking-wide uppercase',
							status === 'active' &&
								'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400',
							status === 'upcoming' &&
								'bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400',
							status === 'expired' && 'bg-muted text-muted-foreground border-muted',
						)}
					>
						{t(config.label)}
					</Badge>

					{!isExpired && (
						<div className="flex gap-1 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
							<TooltipProvider delayDuration={300}>
								<Tooltip>
									<TooltipTrigger asChild>
										<Button
											variant="ghost"
											onClick={handleEdit}
											size="icon"
											className="h-7 w-7 rounded-full hover:bg-primary/10 hover:text-primary"
										>
											<Pencil className="h-3.5 w-3.5" />
										</Button>
									</TooltipTrigger>
									<TooltipContent side="bottom">{t('Tahrirlash')}</TooltipContent>
								</Tooltip>
							</TooltipProvider>

							<TooltipProvider delayDuration={300}>
								<Tooltip>
									<TooltipTrigger asChild>
										<Button
											onClick={() => handleDelete(item.id)}
											variant="ghost"
											size="icon"
											className="h-7 w-7 rounded-full hover:bg-destructive/10 hover:text-destructive"
										>
											<Trash2 className="h-3.5 w-3.5" />
										</Button>
									</TooltipTrigger>
									<TooltipContent side="bottom">{t("O'chirish")}</TooltipContent>
								</Tooltip>
							</TooltipProvider>
						</div>
					)}
				</div>

				{/* Teacher swap: Original → Substitute */}
				<div className="mb-4 flex items-center justify-between">
					<p className="truncate text-sm font-medium text-destructive">
						{getFullName(
							item.original_teacher?.first_name,
							item.original_teacher?.last_name,
						)}
					</p>
					<div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10">
						<ArrowRight className="h-3.5 w-3.5 text-primary" />
					</div>
					<p className="truncate text-sm font-medium text-emerald-600 dark:text-emerald-400">
						{getFullName(
							item.substitute_teacher?.first_name,
							item.substitute_teacher?.last_name,
						)}
					</p>
				</div>

				<div className="mb-3 h-px w-full bg-border" />

				{/* Date range — timeline style */}
				<div className="flex items-center gap-2 text-sm">
					<Calendar className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
					<span className="font-medium tabular-nums">
						{formatDateLocal(item.from_date)}
					</span>
					<span className="text-muted-foreground">—</span>
					<span className="font-medium tabular-nums">
						{formatDateLocal(item.to_date)}
					</span>
				</div>

				{/* Description */}
				{item?.description && (
					<div className="mt-3 flex items-start gap-2 rounded-md bg-muted/50 px-3 py-2">
						<FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
						<p className="text-xs leading-relaxed text-muted-foreground">
							<EllipsesText name={item.description} side="bottom" align="center" />
						</p>
					</div>
				)}
			</CardContent>
		</Card>
	);
};
