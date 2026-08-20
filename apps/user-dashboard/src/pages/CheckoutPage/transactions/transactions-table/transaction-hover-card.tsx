import { useTranslationHook, useLocale } from '@esm-front/shared/hooks';
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from '@esm-front/shared-ui';
import type { Transactions } from '@esm-front/shared/types';
import { formatCurrency, formatDateLocal } from '@esm-front/shared/utils';
import { EyeIcon } from 'lucide-react';
import type { FC, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { getCreatedBy, getDirection, getSubject } from './helpers';

interface Props {
	transaction: Transactions;
}

// Shows the secondary fields the table intentionally hides (subject, type,
// category, description, creator) on hover. The trigger is a decorative icon
// — row click already opens full details, so no keyboard action is needed here.
export const TransactionHoverCard: FC<Props> = ({ transaction }) => {
	const { t } = useTranslation();
	const { translate } = useTranslationHook();
	const { currentLocalDateStringLang } = useLocale();
	const direction = getDirection(transaction);
	const subject = getSubject(transaction);
	const createdBy = getCreatedBy(transaction);
	const typeName = translate(transaction?.transaction_type, 'name');
	const categoryName = translate(transaction?.transaction_category, 'name');
	const { Icon } = direction;

	return (
		<HoverCard openDelay={120} closeDelay={80}>
			<HoverCardTrigger asChild>
				<span
					aria-hidden="true"
					className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
					onClick={(e) => e.stopPropagation()}
				>
					<EyeIcon className="h-4 w-4" />
				</span>
			</HoverCardTrigger>

			<HoverCardContent
				align="end"
				side="left"
				sideOffset={8}
				className="w-80 p-0 overflow-hidden border-border/60"
			>
				<header
					className={`flex items-center gap-3 px-4 py-3 ring-1 ring-inset ${direction.bgClass}`}
				>
					<span
						className={`flex h-9 w-9 items-center justify-center rounded-full bg-background/80 ${direction.iconClass}`}
					>
						<Icon className="h-4 w-4" />
					</span>
					<div className="flex flex-col">
						<span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
							{t(direction.labelKey)}
						</span>
						<span className={`text-base ${direction.amountClass}`}>
							{formatCurrency(
								transaction?.amount,
								currentLocalDateStringLang,
								'UZS',
								0,
							)}
						</span>
					</div>
					<time className="ml-auto text-xs text-muted-foreground tabular-nums">
						{formatDateLocal(transaction?.created_at)}
					</time>
				</header>

				<dl className="grid grid-cols-1 gap-y-2.5 px-4 py-3 text-sm">
					<DetailRow label={t('Tranzaksiya turi')} value={typeName} />
					<DetailRow label={t('Tranzaksiya toifasi')} value={categoryName} />
					<DetailRow label={t("Sub'ekt")} value={subject} />
					{transaction?.allocations && transaction.allocations.length > 0 && (
						<DetailRow
							label={t('Guruhlar')}
							value={
								<ul className="space-y-0.5">
									{transaction.allocations.map((a) => (
										<li key={a.id} className="flex items-center justify-between gap-2">
											<span className="truncate">{a.group?.name ?? '—'}</span>
											<span className="font-mono tabular-nums text-xs text-muted-foreground">
												{formatCurrency(a.amount, currentLocalDateStringLang, 'UZS', 0)}
											</span>
										</li>
									))}
								</ul>
							}
						/>
					)}
					<DetailRow label={t('Tomonidan yaratilgan')} value={createdBy} />
					<DetailRow label={t('Izoh')} value={transaction?.description} />
				</dl>
			</HoverCardContent>
		</HoverCard>
	);
};

interface DetailRowProps {
	label: string;
	value: ReactNode;
}

const DetailRow: FC<DetailRowProps> = ({ label, value }) => (
	<div className="grid grid-cols-[100px_1fr] items-baseline gap-3">
		<dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
			{label}
		</dt>
		<dd className="text-sm text-foreground line-clamp-2 break-words">
			{value || <span className="text-muted-foreground/60">—</span>}
		</dd>
	</div>
);
