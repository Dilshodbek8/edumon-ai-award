import { SmsTemplateType } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	Badge,
	cn,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
	EllipsesText,
} from '@esm-front/shared-ui';
import type { TemplatesType } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
} from '@esm-front/shared/utils';
import {
	CalendarIcon,
	EditIcon,
	EllipsisVertical,
	FileTextIcon,
	ShieldCheckIcon,
	Trash2Icon,
} from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { smsTemplateTypes } from '../../../constants';
import { useDeleteTemplate } from '../_hooks/useDeleteTemplate';

const templateTypeBadgeStyles: Record<string, string> = {
	[SmsTemplateType.GROUP]:
		'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300',
	[SmsTemplateType.STUDENT]:
		'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300',
	[SmsTemplateType.STAFF]:
		'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300',
	[SmsTemplateType.LEAD]:
		'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-300',
};

interface Props {
	readonly data: TemplatesType[];
}

export const MobileTemplates: FC<Props> = ({ data }) => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { handleDeleteTemplate } = useDeleteTemplate();
	const { take, page } = usePagination();
	const smsTemplateTypesList = smsTemplateTypes(t);

	return (
		<div className="space-y-3">
			{data?.map((template, index) => {
				const rowIndex = calculatePaginatedRowIndex({
					page,
					take,
					rowIndex: index,
				});

				const typeStyle = templateTypeBadgeStyles[template.sms_template_type] || '';

				return (
					<div
						onClick={() =>
							navigate(`/settings/client-sms/sms-templates/create/?id=${template.id}`)
						}
						key={template.id}
						className="w-full cursor-pointer rounded-xl border border-border/60 bg-card shadow-sm transition-colors hover:bg-muted/30"
					>
						{/* Card Header */}
						<div className="flex items-center justify-between border-b border-border/40 px-4 py-2.5">
							<div className="flex items-center gap-2">
								<span className="text-xs font-medium text-muted-foreground tabular-nums">
									№ {rowIndex}
								</span>
								<Badge
									variant="outline"
									className={cn('text-[11px] font-medium', typeStyle)}
								>
									{
										smsTemplateTypesList.find(
											(item) => item.value === template.sms_template_type,
										)?.label
									}
								</Badge>
							</div>
							<DropdownMenu>
								<DropdownMenuTrigger onClick={(e) => e.stopPropagation()} asChild>
									<button
										type="button"
										className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
									>
										<EllipsisVertical className="h-4 w-4" />
									</button>
								</DropdownMenuTrigger>
								<DropdownMenuContent side="left" align="start">
									<DropdownMenuItem
										onClick={(event) => {
											event.stopPropagation();
											navigate(
												`/settings/client-sms/sms-templates/create/?id=${template.id}`,
											);
										}}
										className="gap-2"
									>
										<EditIcon className="h-4 w-4" />
										{t('Tahrirlash')}
									</DropdownMenuItem>
									<DropdownMenuItem
										onClick={(event) => {
											event.stopPropagation();
											handleDeleteTemplate(template.id);
										}}
										className="gap-2 text-destructive focus:text-destructive"
									>
										<Trash2Icon className="h-4 w-4" />
										{t("O'chirish")}
									</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>
						</div>

						{/* Card Body */}
						<div className="space-y-3 px-4 py-3">
							{/* Template Text */}
							<div className="flex items-start gap-2.5">
								<FileTextIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
								<EllipsesText
									className="text-sm leading-relaxed"
									name={template?.template_text || '—'}
									side="bottom"
									align="center"
								/>
							</div>

							{/* Provider Moderation */}
							{template?.full_text_for_provider_moderation && (
								<div className="flex items-start gap-2.5">
									<ShieldCheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
									<EllipsesText
										className="text-sm text-muted-foreground"
										name={template.full_text_for_provider_moderation}
										side="bottom"
										align="center"
									/>
								</div>
							)}

							{/* Date */}
							<div className="flex items-center gap-2 text-xs text-muted-foreground">
								<CalendarIcon className="h-3 w-3" />
								{formatDateLocal(template?.created_at)}
							</div>
						</div>
					</div>
				);
			})}
		</div>
	);
};
