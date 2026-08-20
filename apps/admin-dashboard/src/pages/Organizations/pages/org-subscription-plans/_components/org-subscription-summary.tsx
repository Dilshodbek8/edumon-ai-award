import { OrgSubsStatus } from '@esm-front/shared/enum';
import type { OrgSubscriptionType } from '@esm-front/shared/types';
import { formatCurrency, formatDateLocal } from '@esm-front/shared/utils';
import { Badge, Button } from '@esm-front/shared-ui';
import { Edit } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props {
	readonly subscription: OrgSubscriptionType;
	readonly onEdit: (subscription: OrgSubscriptionType) => void;
}

const DAY_MS = 86_400_000;

const STATUS_TINT: Record<OrgSubsStatus, string> = {
	[OrgSubsStatus.ACTIVE]:
		'border-emerald-400/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300',
	[OrgSubsStatus.PAST_DUE]:
		'border-amber-400/40 bg-amber-500/10 text-amber-600 dark:text-amber-300',
	[OrgSubsStatus.CANCELED]:
		'border-rose-400/40 bg-rose-500/10 text-rose-600 dark:text-rose-300',
};

export function OrgSubscriptionSummary({ subscription, onEdit }: Props) {
	const { t } = useTranslation();

	const statusLabel: Record<OrgSubsStatus, string> = {
		[OrgSubsStatus.ACTIVE]: t('Faol'),
		[OrgSubsStatus.CANCELED]: t('Bekor qilingan'),
		[OrgSubsStatus.PAST_DUE]: t("To'lov muddati o'tgan"),
	};

	const intervalLabel: Record<string, string> = {
		MONTH: t('oy'),
		YEAR: t('yil'),
		WEEK: t('hafta'),
		DAY: t('kun'),
	};

	const price = subscription.plan_price;
	const priceSuffix =
		price?.interval === 'CUSTOM'
			? `${price.interval_count ?? ''} ${t('kun')}`.trim()
			: (intervalLabel[price?.interval] ?? '');

	const start = new Date(subscription.start_date).getTime();
	const end = new Date(subscription.end_date).getTime();
	const now = Date.now();
	const total = end - start;
	const elapsedPct =
		total > 0 ? Math.min(100, Math.max(0, ((now - start) / total) * 100)) : 100;
	const daysLeft = Math.ceil((end - now) / DAY_MS);

	const isCanceled = subscription.status === OrgSubsStatus.CANCELED;
	const expired = daysLeft < 0;
	const endingSoon = !expired && daysLeft <= 7;

	const remainingLabel = expired
		? t('Muddati tugagan')
		: daysLeft === 0
			? t('Bugun tugaydi')
			: `${daysLeft} ${t('kun')}`;

	const barTint = isCanceled
		? 'bg-muted-foreground/40'
		: expired
			? 'bg-rose-500'
			: endingSoon
				? 'bg-amber-500'
				: 'bg-primary';

	const remainingTint = isCanceled
		? 'text-muted-foreground'
		: expired
			? 'text-rose-600 dark:text-rose-300'
			: endingSoon
				? 'text-amber-600 dark:text-amber-300'
				: 'text-foreground';

	return (
		<section className="mt-4 rounded-xl border">
			<div className="flex flex-wrap items-start justify-between gap-3 p-4">
				<div className="min-w-0">
					<div className="flex flex-wrap items-center gap-2.5">
						<h2 className="font-semibold text-lg leading-tight">
							{subscription.plan?.name}
						</h2>
						<Badge variant="outline" className={STATUS_TINT[subscription.status]}>
							{statusLabel[subscription.status]}
						</Badge>
					</div>
					{price?.amount != null && (
						<p className="mt-1 font-medium text-sm">
							{formatCurrency(price.amount, 'uz-UZ')}
							{priceSuffix ? (
								<span className="text-muted-foreground"> / {priceSuffix}</span>
							) : null}
						</p>
					)}
					{subscription.plan?.description && (
						<p
							className="mt-1 line-clamp-2 max-w-prose text-muted-foreground text-sm"
							title={subscription.plan.description}
						>
							{subscription.plan.description}
						</p>
					)}
				</div>

				<Button
					onClick={() => onEdit(subscription)}
					variant="outline"
					type="button"
					className="shrink-0"
				>
					<Edit className="h-4 w-4" />
					<span className="ml-1.5">{t('Tahrirlash')}</span>
				</Button>
			</div>

			<div className="border-t px-4 py-3.5">
				<div className="flex items-baseline justify-between gap-4 text-sm">
					<div>
						<div className="text-muted-foreground text-xs">
							{t('Boshlanish sanasi')}
						</div>
						<div className="font-medium tabular-nums">
							{formatDateLocal(subscription.start_date)}
						</div>
					</div>
					<div className="text-center">
						<div className="text-muted-foreground text-xs">{t('Qolgan muddat')}</div>
						<div className={`font-medium tabular-nums ${remainingTint}`}>
							{remainingLabel}
						</div>
					</div>
					<div className="text-right">
						<div className="text-muted-foreground text-xs">{t('Tugash sanasi')}</div>
						<div className="font-medium tabular-nums">
							{formatDateLocal(subscription.end_date)}
						</div>
					</div>
				</div>
				<div
					className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-secondary"
					role="progressbar"
					aria-valuemin={0}
					aria-valuemax={100}
					aria-valuenow={Math.round(elapsedPct)}
					aria-label={t('Qolgan muddat')}
				>
					<div
						className={`h-full rounded-full transition-[width] duration-300 ${barTint}`}
						style={{ width: `${elapsedPct}%` }}
					/>
				</div>
			</div>
		</section>
	);
}
