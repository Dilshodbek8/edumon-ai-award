import type { OrgSubscriptionType } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import { useTranslation } from 'react-i18next';

interface Props {
	readonly subscription: OrgSubscriptionType;
}

function meterTint(pct: number) {
	if (pct >= 100) return 'bg-rose-500';
	if (pct >= 80) return 'bg-amber-500';
	return 'bg-primary';
}

export function OrgSubscriptionUsage({ subscription }: Props) {
	const { t, i18n } = useTranslation();

	const lang = i18n.language;
	const localized = (pu?: {
		description_uz?: string;
		description_ru?: string;
		description_en?: string;
	}) =>
		(lang === 'ru'
			? pu?.description_ru
			: lang === 'en'
				? pu?.description_en
				: pu?.description_uz) ??
		pu?.description_uz ??
		'';
	const unit = (pu?: {
		measurement_unit_uz?: string;
		measurement_unit_ru?: string;
		measurement_unit_en?: string;
	}) =>
		(lang === 'ru'
			? pu?.measurement_unit_ru
			: lang === 'en'
				? pu?.measurement_unit_en
				: pu?.measurement_unit_uz) ?? '';

	const usages = subscription.subscription_usage ?? [];
	if (usages.length === 0) return null;

	const limitFor = (usageTypeId: string) =>
		subscription.plan?.plan_limits?.find(
			(l) => l.plan_usage_type_id === usageTypeId,
		)?.limit;

	const num = (n: number) => (Math.round(n * 100) / 100).toLocaleString('ru-RU');

	return (
		<section className="mt-6">
			<h3 className="mb-3 font-medium text-lg">{t('Foydalanish')}</h3>
			<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
				{usages.map((u) => {
					const limit = limitFor(u.usage_type_id);
					const unlimited = limit == null;
					const pct = unlimited
						? 0
						: limit > 0
							? (u.used_amount / limit) * 100
							: 100;
					const usageUnit = unit(u.plan_usage_type);

					return (
						<div key={u.id} className="rounded-xl border p-4">
							<div className="flex items-start justify-between gap-2">
								<div className="font-medium text-sm">
									{localized(u.plan_usage_type) || t('Foydalanish turi')}
								</div>
								{unlimited ? (
									<span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-secondary-foreground text-xs">
										{t('Cheklanmagan')}
									</span>
								) : (
									<span className="shrink-0 text-muted-foreground text-xs tabular-nums">
										{Math.round(pct)}%
									</span>
								)}
							</div>

							<div className="mt-1.5 text-sm tabular-nums">
								<span className="font-semibold">{num(u.used_amount)}</span>
								{!unlimited && (
									<span className="text-muted-foreground"> / {num(limit)}</span>
								)}
								{usageUnit ? (
									<span className="text-muted-foreground"> {usageUnit}</span>
								) : null}
							</div>

							{!unlimited && (
								<div
									className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary"
									role="progressbar"
									aria-valuemin={0}
									aria-valuemax={100}
									aria-valuenow={Math.min(100, Math.round(pct))}
								>
									<div
										className={`h-full rounded-full transition-[width] duration-300 ${meterTint(pct)}`}
										style={{ width: `${Math.min(100, pct)}%` }}
									/>
								</div>
							)}

							<div className="mt-2 text-muted-foreground text-xs tabular-nums">
								{t('Foydalanish davri')}: {formatDateLocal(u.period_start)} –{' '}
								{formatDateLocal(u.period_end)}
							</div>
						</div>
					);
				})}
			</div>
		</section>
	);
}
