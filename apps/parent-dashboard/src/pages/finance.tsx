import { useTransactionControllerGetTransaction } from '@esm-front/shared';
import type { APIResponse, Transactions } from '@esm-front/shared/types';
import { endOfDay, endOfMonth, format, startOfMonth } from 'date-fns';
import type { TFunction } from 'i18next';
import { useMemo, useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { useTranslation } from 'react-i18next';
import { Avatar, Eyebrow, Glass } from '../components/ui/primitives';
import { formatUZS, useApp } from '../store/app-store';
import { useParentStore } from '../store/use-parent-store';
import { haptic, useTelegramMainButton } from '@esm-front/shared/utils';
import { DateRangePicker } from './-components/date-range-picker';
import { ProgressKpiCard } from './-components/progress-kpi-card';

const DOW_KEYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

// Color accents — green for PAYMENT (money in), red for CHARGE (money out).
const SIGN_ACCENT = {
	in: 'hsl(141 70% 55%)',
	out: 'hsl(355 75% 60%)',
} as const;

// Resolve a transaction_type's display name for the current locale.
// Backend returns name_uz/name_ru/name_en — pick by `i18n.language` with
// a graceful fallback chain.
function resolveLocalized(
	v:
		| {
				name_uz?: string | null;
				name_ru?: string | null;
				name_en?: string | null;
		  }
		| undefined,
	lang: string,
): string {
	if (!v) return '';
	if (lang.startsWith('ru')) return v.name_ru || v.name_uz || v.name_en || '';
	if (lang.startsWith('en')) return v.name_en || v.name_uz || v.name_ru || '';
	return v.name_uz || v.name_ru || v.name_en || '';
}

export default function FinancePage() {
	const { t, i18n } = useTranslation();
	const { activeKid, kids } = useApp();
	const activeKidId = useParentStore((s) => s.activeKidId);
	const setActiveKidId = useParentStore((s) => s.setActiveKidId);
	const parentInfo = useParentStore((s) => s.parentInfo);

	const activeChild = useMemo(
		() => parentInfo?.children?.find((c) => c.id === activeKid.id) ?? null,
		[parentInfo, activeKid.id],
	);

	const [range, setRange] = useState<DateRange | undefined>(() => {
		const now = new Date();
		return { from: startOfMonth(now), to: endOfDay(now) };
	});

	const fromIso = range?.from?.toISOString();
	const toIso = (range?.to ?? range?.from)?.toISOString();

	// IDOR: see docs/PARENT_DASHBOARD.md "What's deferred to Phase 2" —
	// the gateway route still trusts any student_id paired with a valid JWT.
	const { data, isLoading } = useTransactionControllerGetTransaction<
		APIResponse<Transactions>
	>(
		{
			branch_id: activeChild?.branch_id ?? '',
			student_id: activeChild?.id ?? '',
			from_date: fromIso ?? '',
			to_date: toIso ?? '',
			page: '0',
			take: '1000',
			pageable: true,
		},
		{
			query: {
				enabled: Boolean(
					activeChild?.id && activeChild?.branch_id && fromIso && toIso,
				),
				staleTime: 1000 * 60 * 2,
			},
		},
	);

	const transactions = useMemo<Transactions[]>(
		() => (Array.isArray(data?.data) ? data!.data : []),
		[data],
	);

	// Sort desc by created_at — most recent first.
	const sortedTransactions = useMemo(
		() =>
			[...transactions].sort((a, b) => b.created_at.localeCompare(a.created_at)),
		[transactions],
	);

	// Per-range aggregates: sum of positive amounts (money paid in) and
	// Per-range aggregate: sum of positive amounts (money paid in).
	// `amount` is signed in the backend; refunds flip negative, so this
	// only counts true incoming payments without needing to inspect
	// `transaction_type.name`.
	const stats = useMemo(() => {
		let paidIn = 0;
		for (const tx of transactions) {
			if (tx.amount > 0) paidIn += tx.amount;
		}
		return { paidIn };
	}, [transactions]);

	// Current balance from parentInfo (no extra fetch). `financial_status`
	// is an array with possible WITH_DEBT / WITH_DISCOUNT / NO_DEBT.
	const balance = activeChild?.balance ?? 0;
	const inDebt =
		activeChild?.financial_status?.includes('WITH_DEBT') || balance < 0;
	const balanceAccent = inDebt ? SIGN_ACCENT.out : SIGN_ACCENT.in;

	const highlightedKidId = activeKidId || activeKid.id;

	// Telegram MainButton — sticky native CTA fires the Payme handoff.
	// Pattern mirrors the overview page so debtors get one consistent
	// "Hozir to'lash" affordance everywhere inside Telegram. When the
	// real Payme integration lands this can switch to opening that URL
	// via Telegram.WebApp.openLink instead of an internal navigate.
	useTelegramMainButton(
		inDebt
			? {
					text: t("Hozir to'lash"),
					onClick: () => {
						haptic.impact('medium');
						// Already on /finance — for now just give the haptic.
						// Future: open Payme URL via openLink().
					},
					color: '#F26D78',
					textColor: '#FFFFFF',
				}
			: null,
	);

	return (
		<div className="space-y-3 px-3 pb-4 pt-3 md:space-y-4 md:p-9">
			{/* Filter rail — kid chips only (finance is per-student). */}
			<div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
				<div className="flex flex-wrap items-center gap-2">
					{kids.map((k) => {
						const on = highlightedKidId === k.id;
						return (
							<button
								key={k.id}
								type="button"
								onClick={() => setActiveKidId(k.id)}
								className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12px] transition-colors"
								style={{
									background: on ? 'var(--neon-soft-2)' : 'var(--surface-3)',
									borderColor: on ? 'var(--neon-border-strong)' : 'var(--hairline)',
									color: on ? 'var(--ink)' : 'var(--ink-2)',
									fontWeight: on ? 600 : 500,
								}}
							>
								<Avatar initials={k.initials} bg={k.avatarBg} size={20} />
								{k.firstName}
							</button>
						);
					})}
				</div>
			</div>

			{!activeChild ? (
				<Glass padding={24}>
					<div className="text-center text-[14px] text-ink-2">
						{t('Farzand tanlanmagan')}
					</div>
				</Glass>
			) : (
				<>
					{/* Date picker + KPI strip */}
					<div className="grid gap-4 md:grid-cols-[320px_1fr]">
						<div>
							<Eyebrow className="mb-2 ml-1">{t("Sana oralig'i")}</Eyebrow>
							<DateRangePicker
								range={range}
								onChange={setRange}
								toDate={endOfMonth(new Date())}
							/>
						</div>

						<div className="grid grid-cols-1 gap-3 self-start sm:grid-cols-2">
							<ProgressKpiCard
								label={inDebt ? t('Qarz') : t('Balans')}
								value={formatUZS(balance)}
								accent={balanceAccent}
								hint={inDebt ? t('Joriy qarzdorlik') : t('Joriy balans · UZS')}
							/>
							<ProgressKpiCard
								label={t("Davr ichida to'langan")}
								value={`+${formatUZS(stats.paidIn)}`}
								accent={SIGN_ACCENT.in}
								hint={t('UZS · {{n}} tranzaksiya', {
									n: transactions.filter((tx) => tx.amount > 0).length,
								})}
							/>
						</div>
					</div>

					{/* Transactions list */}
					<div>
						<div className="mb-3 flex items-center justify-between gap-3">
							<Eyebrow>{t('Tranzaksiyalar')}</Eyebrow>
							<span className="mono text-[11px] uppercase tracking-[0.1em] text-ink-2">
								{isLoading
									? t('Yuklanmoqda...')
									: t('{{n}} ta tranzaksiya', {
											n: sortedTransactions.length,
										})}
							</span>
						</div>
						{isLoading ? (
							<Glass padding={20}>
								<div className="text-center text-[13.5px] text-ink-2">
									{t('Yuklanmoqda...')}
								</div>
							</Glass>
						) : sortedTransactions.length === 0 ? (
							<Glass padding={24}>
								<div className="text-center text-[13.5px] text-ink-2">
									{t("Bu davr uchun tranzaksiya yo'q")}
								</div>
							</Glass>
						) : (
							<div className="space-y-2">
								{/* Stagger keyframes — one-shot fade+slide reveal as
								    rows mount. Pure CSS, scoped via class name. */}
								<style>{`
									@keyframes tx-row-in {
										from { opacity: 0; transform: translateX(-8px); }
										to   { opacity: 1; transform: translateX(0); }
									}
									@keyframes tx-row-scan {
										0%   { transform: translateX(-100%); opacity: 0; }
										35%  { opacity: 1; }
										100% { transform: translateX(120%); opacity: 0; }
									}
									.tx-row {
										animation: tx-row-in 360ms cubic-bezier(0.22, 1, 0.36, 1) both;
									}
									.tx-row .tx-scan {
										transform: translateX(-100%);
										opacity: 0;
									}
									.tx-row:hover .tx-scan,
									.tx-row:focus-visible .tx-scan {
										animation: tx-row-scan 900ms ease-out;
									}
								`}</style>
								{sortedTransactions.map((tx, i) => (
									<TransactionRow
										key={tx.id}
										tx={tx}
										t={t}
										lang={i18n.language}
										index={i}
									/>
								))}
							</div>
						)}
					</div>
				</>
			)}
		</div>
	);
}

interface TransactionRowProps {
	tx: Transactions;
	t: TFunction;
	lang: string;
	index: number;
}

function TransactionRow({ tx, t, lang, index }: TransactionRowProps) {
	const isIncoming = tx.amount > 0;
	const accent = isIncoming ? SIGN_ACCENT.in : SIGN_ACCENT.out;
	const accentSoft = accent.replace('hsl(', 'hsla(').replace(')', ' / 0.08)');
	const accentGlow = accent.replace('hsl(', 'hsla(').replace(')', ' / 0.45)');

	const dt = new Date(tx.created_at);
	const dateValid = !Number.isNaN(dt.getTime());
	const dayNum = dateValid ? format(dt, 'dd') : '—';
	const dayKey = dateValid ? DOW_KEYS[dt.getDay()] : null;
	const monthShort = dateValid ? format(dt, 'MMM') : '';
	const yearShort = dateValid ? format(dt, 'yyyy') : '';

	const methodName = resolveLocalized(tx.payment_method, lang);
	const typeName = resolveLocalized(tx.transaction_type, lang);
	const groupName = tx.group?.name ?? '';

	// Cap the stagger so a 50-row list doesn't end with a 1-second delay.
	const animDelay = `${Math.min(index * 28, 360)}ms`;

	return (
		<Glass padding={0} className="tx-row" style={{ animationDelay: animDelay }}>
			<div className="relative overflow-hidden rounded-[inherit]">
				{/* Vertical accent stripe — turns into a glow on hover */}
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-y-0 left-0 w-[3px]"
					style={{
						background: accent,
						boxShadow: `0 0 12px ${accentGlow}`,
					}}
				/>
				{/* Subtle paper-texture wash, sign-colored — kept very low
				    opacity so it reads as atmosphere, not decoration. */}
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-0"
					style={{
						background: `linear-gradient(135deg, ${accentSoft}, transparent 55%)`,
					}}
				/>
				{/* Printer-head scan beam on hover (animation defined in
				    parent <style> block) */}
				<div
					aria-hidden="true"
					className="tx-scan pointer-events-none absolute inset-y-0 left-0 w-16"
					style={{
						background: `linear-gradient(90deg, transparent, ${accentSoft}, transparent)`,
					}}
				/>

				<div className="relative px-4 py-3.5 pl-5">
					{/* Top metadata strip — receipt code on left, status on right */}
					<div className="mb-2 flex items-center justify-between gap-3 text-[10px] uppercase tracking-[0.14em]">
						<span
							className="mono font-semibold text-ink-2"
							style={{ letterSpacing: '0.14em' }}
						>
							N°{' '}
							<span style={{ color: 'var(--ink-2)' }}>
								{tx.code || `${tx.id.slice(0, 8).toUpperCase()}`}
							</span>
						</span>
						{typeName && (
							<span
								className="mono inline-flex items-center gap-1.5 font-semibold"
								style={{ color: accent }}
							>
								<span
									className="inline-block h-1 w-1 rounded-full"
									style={{ background: accent, boxShadow: `0 0 6px ${accentGlow}` }}
								/>
								{typeName}
							</span>
						)}
					</div>

					{/* Body — grid: [date stamp] [method + description] [amount] */}
					<div className="grid grid-cols-[auto_1fr_auto] items-center gap-3 md:grid-cols-[58px_1fr_auto] md:gap-5">
						{/* Date stamp — passport-style 3-line block */}
						<div className="flex flex-col items-center">
							<span
								className="font-light leading-none text-ink"
								style={{
									fontSize: '26px',
									fontVariantNumeric: 'tabular-nums',
									fontFamily: 'ui-monospace, "Geist Mono", monospace',
								}}
							>
								{dayNum}
							</span>
							{dayKey && (
								<span className="mono mt-1 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-ink-2">
									{t(dayKey)}
								</span>
							)}
							<span className="mono mt-[1px] text-[8.5px] font-medium uppercase tracking-[0.18em] text-muted">
								{monthShort} '{yearShort.slice(2)}
							</span>
						</div>

						{/* Method + description (middle column, ledger style) */}
						<div className="min-w-0">
							<div
								className="line-clamp-1 text-[16px] font-semibold tracking-tight text-ink"
								style={{ letterSpacing: '-0.005em' }}
							>
								{methodName || t("To'lov")}
							</div>
							{(groupName || tx.description) && (
								<div className="mt-1 line-clamp-1 flex items-baseline gap-1.5 text-[11.5px] text-ink-2">
									{groupName && (
										<>
											<span className="mono font-semibold uppercase tracking-[0.1em] text-muted">
												{groupName}
											</span>
											{tx.description && (
												<span
													aria-hidden="true"
													className="text-muted"
													style={{ opacity: 0.6 }}
												>
													·
												</span>
											)}
										</>
									)}
									{tx.description && (
										<span
											className="truncate italic"
											style={{ fontFamily: 'Georgia, serif' }}
										>
											"{tx.description}"
										</span>
									)}
								</div>
							)}
						</div>

						{/* Amount — hero, right-aligned, sign-colored */}
						<div className="text-right">
							<div className="flex items-baseline justify-end gap-1">
								<span
									className="mono leading-none"
									style={{
										fontSize: '11px',
										fontWeight: 600,
										color: accent,
										opacity: 0.8,
									}}
								>
									{isIncoming ? '+' : '−'}
								</span>
								<span
									className="mono leading-none"
									style={{
										fontSize: '24px',
										fontWeight: 700,
										color: 'var(--ink)',
										fontVariantNumeric: 'tabular-nums',
										letterSpacing: '-0.01em',
									}}
								>
									{formatUZS(Math.abs(tx.amount))}
								</span>
							</div>
							<div className="mono mt-1.5 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-muted">
								UZS
							</div>
						</div>
					</div>
				</div>
			</div>
		</Glass>
	);
}
