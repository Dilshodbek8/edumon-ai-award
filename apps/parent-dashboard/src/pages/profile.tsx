import {
	useAuthControllerUpdatePassword,
	UserTypeEnum,
} from '@esm-front/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { Icon } from '../components/ui/icon';
import { Eyebrow, Tag } from '../components/ui/primitives';
import { useParentLogout } from '../hooks/use-parent-logout';
import { useApp } from '../store/app-store';
import { useParentStore } from '../store/use-parent-store';

// `+998901234567` -> `+998 90 123 45 67`. Falls back to the raw input
// when it doesn't match the Uzbekistan E.164 shape.
function formatUzPhone(raw: string | undefined | null): string {
	if (!raw) return '';
	const m = raw.match(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/u);
	if (!m) return raw;
	return `+998 ${m[1]} ${m[2]} ${m[3]} ${m[4]}`;
}

function initialsFromName(
	first?: string | null,
	last?: string | null,
	phone?: string | null,
): string {
	const f = first?.trim()?.[0] ?? '';
	const l = last?.trim()?.[0] ?? '';
	const both = `${f}${l}`.toUpperCase();
	if (both) return both;
	const digits = phone?.replace(/\D/g, '') ?? '';
	return digits.slice(-2) || '·';
}

// A repeating-gradient strip that reads like a scanned barcode. Used at the
// top and bottom of the hero pass as a tactile, ID-card detail.
const BARCODE_BG =
	'repeating-linear-gradient(90deg, var(--hairline-strong) 0px, var(--hairline-strong) 1px, transparent 1px, transparent 3px, var(--hairline) 3px, var(--hairline) 5px, transparent 5px, transparent 8px, var(--hairline-strong) 8px, var(--hairline-strong) 10px, transparent 10px, transparent 14px)';

interface StampTileProps {
	label: string;
	value: string;
	unit?: string;
	emphasis?: 'neon' | 'success' | 'muted';
}

function StampTile({ label, value, unit, emphasis = 'muted' }: StampTileProps) {
	const color =
		emphasis === 'neon'
			? 'var(--neon)'
			: emphasis === 'success'
				? 'var(--success)'
				: 'var(--ink)';
	return (
		<div
			className="relative rounded-xl border px-3.5 py-3"
			style={{
				background: 'var(--surface-3)',
				borderColor: 'var(--hairline)',
			}}
		>
			<div className="mono text-[9px] tracking-[0.12em] text-muted uppercase">
				{label}
			</div>
			<div className="mt-1 flex items-baseline gap-1.5">
				<span
					className="mono text-[22px] font-semibold leading-none tracking-tight"
					style={{ color, fontFeatureSettings: '"tnum" 1, "ss01" 1' }}
				>
					{value}
				</span>
				{unit && (
					<span className="mono text-[9.5px] tracking-[0.08em] text-muted uppercase">
						{unit}
					</span>
				)}
			</div>
		</div>
	);
}

interface ChangePasswordFormState {
	current: string;
	next: string;
	confirm: string;
}

/**
 * In-profile change-password card. Visible to every parent, but highlights
 * with a neon "XAVFSIZLIK" eyebrow + pulsing dot while `is_default_password`
 * is true. On success, optimistically flips that flag so the MainLayout
 * banner disappears immediately; React Query invalidation triggers a fresh
 * `/auth/info` fetch as the source of truth.
 */
function ChangePasswordCard() {
	const { t } = useTranslation();
	const parentInfo = useParentStore((s) => s.parentInfo);
	const setParentInfo = useParentStore((s) => s.setParentInfo);
	const queryClient = useQueryClient();
	const [searchParams, setSearchParams] = useSearchParams();
	const currentInputRef = useRef<HTMLInputElement | null>(null);

	const isDefault = Boolean(parentInfo?.is_default_password);

	const [form, setForm] = useState<ChangePasswordFormState>({
		current: '',
		next: '',
		confirm: '',
	});
	const [submitted, setSubmitted] = useState(false);
	const [serverError, setServerError] = useState<string | null>(null);

	// Auto-focus the "current password" field when arriving from the
	// MainLayout banner CTA (which sets ?changePassword=1).
	useEffect(() => {
		if (searchParams.get('changePassword') === '1') {
			setTimeout(() => currentInputRef.current?.focus(), 100);
			// Clean the URL once we've consumed the hint so a manual scroll
			// or back-nav doesn't re-trigger.
			const next = new URLSearchParams(searchParams);
			next.delete('changePassword');
			setSearchParams(next, { replace: true });
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const { mutate, isPending } = useAuthControllerUpdatePassword();

	const errors = (() => {
		const e: Partial<Record<keyof ChangePasswordFormState, string>> = {};
		if (form.current.length === 0) e.current = t('Majburiy maydon');
		if (form.next.length < 8) e.next = t('Parol kamida 8 ta belgi');
		else if (!/[A-Za-z]/u.test(form.next) || !/\d/u.test(form.next))
			e.next = t("Parol harfdan va raqamdan iborat bo'lsin");
		else if (form.next === form.current)
			e.next = t('Yangi parol joriy paroldan farq qilsin');
		if (form.confirm !== form.next) e.confirm = t('Parollar mos kelmadi');
		return e;
	})();

	const hasErrors = Object.keys(errors).length > 0;

	const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setSubmitted(true);
		setServerError(null);
		if (hasErrors || !parentInfo?.id) return;
		mutate(
			{
				data: {
					id: parentInfo.id,
					old_passwrd: form.current,
					new_passwrd: form.next,
					user_type: UserTypeEnum.PARENT,
				},
			},
			{
				onSuccess: () => {
					if (parentInfo) {
						setParentInfo({
							...parentInfo,
							is_default_password: false,
						});
					}
					queryClient.invalidateQueries({
						predicate: (q) => {
							const k = q.queryKey?.[0];
							return typeof k === 'string' && k.includes('auth');
						},
					});
					setForm({ current: '', next: '', confirm: '' });
					setSubmitted(false);
					setServerError(t("Parol o'zgartirildi"));
					setTimeout(() => setServerError(null), 4000);
				},
				onError: (err: unknown) => {
					const message =
						(err as { message?: string })?.message ??
						t("Parolni o'zgartirib bo'lmadi");
					setServerError(message);
				},
			},
		);
	};

	const fieldStyle = (hasErr: boolean): React.CSSProperties => ({
		width: '100%',
		padding: '10px 12px',
		borderRadius: 10,
		background: 'var(--surface-3)',
		border: `1px solid ${
			hasErr && submitted ? 'var(--danger-border, #ff5d6c)' : 'var(--hairline)'
		}`,
		color: 'var(--ink)',
		fontSize: 13,
		outline: 'none',
	});

	return (
		<section className="dossier-rise mt-6" style={{ animationDelay: '280ms' }}>
			<div
				className="rounded-2xl border p-5"
				style={{
					background: isDefault
						? 'linear-gradient(135deg, var(--neon-soft) 0%, var(--surface-2) 70%)'
						: 'var(--surface-2)',
					borderColor: isDefault ? 'var(--neon-border)' : 'var(--hairline)',
					boxShadow: 'var(--card-shadow)',
				}}
			>
				<div className="mb-4 flex items-center justify-between gap-3">
					<div className="min-w-0">
						{isDefault && (
							<div className="mono mb-1 flex items-center gap-1.5 text-[10px] tracking-[0.18em] uppercase">
								<span
									aria-hidden="true"
									style={{
										display: 'inline-block',
										width: 7,
										height: 7,
										borderRadius: '50%',
										background: 'var(--neon)',
										boxShadow: '0 0 6px var(--neon-glow)',
									}}
								/>
								<span style={{ color: 'var(--neon)' }}>{t('XAVFSIZLIK')}</span>
							</div>
						)}
						<Eyebrow>{t("Parolni o'zgartirish")}</Eyebrow>
						<div
							className="mt-1.5 text-[13px] leading-snug"
							style={{ color: 'var(--ink-2)' }}
						>
							{isDefault
								? t("Standart parolingizni o'zgartiring")
								: t('Hisobingiz xavfsizligi uchun')}
						</div>
					</div>
					<Icon name="lock" size={18} color="var(--ink-2)" />
				</div>

				<form onSubmit={onSubmit} className="grid gap-3" noValidate>
					<div>
						<label
							className="mono mb-1 block text-[10px] tracking-[0.14em] uppercase"
							style={{ color: 'var(--muted)' }}
						>
							{t('Joriy parol')}
						</label>
						<input
							ref={currentInputRef}
							type="password"
							autoComplete="current-password"
							value={form.current}
							onChange={(e) => setForm({ ...form, current: e.target.value })}
							placeholder={isDefault ? '+998…' : ''}
							style={fieldStyle(Boolean(errors.current))}
						/>
						{submitted && errors.current && (
							<div
								className="mt-1 text-[11.5px]"
								style={{ color: 'var(--danger, #ff5d6c)' }}
							>
								{errors.current}
							</div>
						)}
					</div>

					<div className="grid gap-3 sm:grid-cols-2">
						<div>
							<label
								className="mono mb-1 block text-[10px] tracking-[0.14em] uppercase"
								style={{ color: 'var(--muted)' }}
							>
								{t('Yangi parol')}
							</label>
							<input
								type="password"
								autoComplete="new-password"
								value={form.next}
								onChange={(e) => setForm({ ...form, next: e.target.value })}
								style={fieldStyle(Boolean(errors.next))}
							/>
							{submitted && errors.next && (
								<div
									className="mt-1 text-[11.5px]"
									style={{ color: 'var(--danger, #ff5d6c)' }}
								>
									{errors.next}
								</div>
							)}
						</div>
						<div>
							<label
								className="mono mb-1 block text-[10px] tracking-[0.14em] uppercase"
								style={{ color: 'var(--muted)' }}
							>
								{t('Yangi parolni tasdiqlang')}
							</label>
							<input
								type="password"
								autoComplete="new-password"
								value={form.confirm}
								onChange={(e) => setForm({ ...form, confirm: e.target.value })}
								style={fieldStyle(Boolean(errors.confirm))}
							/>
							{submitted && errors.confirm && (
								<div
									className="mt-1 text-[11.5px]"
									style={{ color: 'var(--danger, #ff5d6c)' }}
								>
									{errors.confirm}
								</div>
							)}
						</div>
					</div>

					{serverError && (
						<div
							className="rounded-lg border px-3 py-2 text-[12.5px]"
							style={{
								background:
									serverError === t("Parol o'zgartirildi")
										? 'var(--success-soft, var(--neon-soft))'
										: 'var(--danger-soft, rgba(255,93,108,0.08))',
								borderColor:
									serverError === t("Parol o'zgartirildi")
										? 'var(--neon-border)'
										: 'var(--danger-border, #ff5d6c)',
								color:
									serverError === t("Parol o'zgartirildi")
										? 'var(--neon)'
										: 'var(--danger, #ff5d6c)',
							}}
						>
							{serverError}
						</div>
					)}

					<button
						type="submit"
						disabled={isPending}
						className="mono mt-1 self-start rounded-lg border px-5 py-2.5 text-[11px] tracking-[0.16em] uppercase transition-colors"
						style={{
							background: 'var(--neon)',
							color: '#06121a',
							borderColor: 'var(--neon-border-strong)',
							boxShadow: '0 0 14px var(--neon-glow)',
							cursor: isPending ? 'wait' : 'pointer',
							opacity: isPending ? 0.7 : 1,
						}}
					>
						{isPending ? t('Saqlanmoqda...') : t("Parolni o'zgartirish")}
					</button>
				</form>
			</div>
		</section>
	);
}

export default function ProfilePage() {
	const { t } = useTranslation();
	const { kids, activeKidId, parentInfo } = useApp();
	const logout = useParentLogout();

	// Identity — same fallback chain as the sidebar so the hero never reads empty.
	const profileSource =
		parentInfo?.first_name || parentInfo?.last_name
			? {
					first_name: parentInfo?.first_name ?? '',
					last_name: parentInfo?.last_name ?? '',
				}
			: (parentInfo?.parent_profiles?.[0] ?? null);
	const fullName =
		`${profileSource?.first_name ?? ''} ${profileSource?.last_name ?? ''}`.trim() ||
		formatUzPhone(parentInfo?.phone_number) ||
		t('Profil');
	const phoneDisplay =
		formatUzPhone(parentInfo?.phone_number) || t("Profil to'liq emas");
	const profileInitials = initialsFromName(
		profileSource?.first_name,
		profileSource?.last_name,
		parentInfo?.phone_number,
	);

	// File metadata — every value derived from real auth/info payload.
	const primaryProfile = parentInfo?.parent_profiles?.[0];
	const branchName = primaryProfile?.branch_name ?? '';
	const orgName = primaryProfile?.org_name ?? 'EDUMON';
	const parentType = primaryProfile?.type ?? 'PARENT';
	const childrenCount = parentInfo?.children?.length ?? kids.length;
	// Last 8 chars of the user id, used as a serial on the pass (uniform-width).
	const memberSerial = (parentInfo?.id ?? '')
		.slice(-8)
		.toUpperCase()
		.padStart(8, '0');

	return (
		<div className="mx-auto max-w-[1180px] px-3 pb-4 pt-3 md:p-9">
			{/* ─────────────────────────────────────  HERO PASS  ──────────────────────── */}
			<div
				className="dossier-rise relative overflow-hidden rounded-2xl border"
				style={{
					background:
						'linear-gradient(135deg, var(--surface-2) 0%, var(--surface) 60%, var(--surface-3) 100%)',
					borderColor: 'var(--hairline)',
					boxShadow: 'var(--card-shadow)',
					animationDelay: '0ms',
				}}
			>
				{/* Top ticker — serial + status */}
				<div
					className="flex items-center justify-between gap-3 border-b px-5 py-2.5"
					style={{ borderColor: 'var(--hairline)' }}
				>
					<div className="flex items-center gap-2 min-w-0">
						<span
							className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
							style={{
								background: 'var(--success)',
								boxShadow: '0 0 8px var(--success)',
							}}
						/>
						<span className="mono text-[10px] tracking-[0.14em] text-ink-2 uppercase truncate">
							{t('Ota-ona fayli')} · #{memberSerial}
						</span>
					</div>
					<div
						className="hidden md:block h-3 flex-1 max-w-[200px] mx-3 opacity-50"
						style={{ background: BARCODE_BG }}
						aria-hidden="true"
					/>
					<span className="mono text-[10px] tracking-[0.16em] text-success uppercase shrink-0">
						● {t('FAOL')}
					</span>
				</div>

				{/* Subtle scanning beam across the hero on mount */}
				<div
					className="pointer-events-none absolute inset-x-0 top-9 bottom-0 overflow-hidden"
					aria-hidden="true"
				>
					<div
						className="dossier-scan absolute top-0 bottom-0 w-[40%]"
						style={{
							background:
								'linear-gradient(90deg, transparent 0%, var(--neon-soft) 50%, transparent 100%)',
							filter: 'blur(20px)',
						}}
					/>
				</div>

				{/* Main grid: avatar (40%) · identity (35%) · stamp tiles (25%) */}
				<div className="relative grid grid-cols-12 gap-5 md:gap-7 p-5 md:p-8">
					{/* Avatar tile */}
					<div className="col-span-12 md:col-span-4">
						<div
							className="relative aspect-square w-full max-w-[200px] mx-auto md:mx-0 rounded-2xl overflow-hidden"
							style={{
								background:
									'radial-gradient(circle at 30% 25%, #B86CFF 0%, #855CD9 35%, #4A2F8A 80%, #2A1850 100%)',
								boxShadow:
									'0 22px 60px var(--neon-glow), inset 0 1px 0 rgba(255,255,255,0.18)',
							}}
						>
							{/* Soft grain via layered radials */}
							<div
								className="absolute inset-0 opacity-60 mix-blend-overlay"
								style={{
									background:
										'radial-gradient(circle at 80% 80%, rgba(255,255,255,0.25), transparent 45%), radial-gradient(circle at 15% 70%, rgba(0,0,0,0.4), transparent 50%)',
								}}
								aria-hidden="true"
							/>
							{/* Corner crop marks */}
							{(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
								<span
									key={c}
									className="absolute h-3 w-3 border-white/40"
									style={{
										top: c[0] === 't' ? 8 : 'auto',
										bottom: c[0] === 'b' ? 8 : 'auto',
										left: c[1] === 'l' ? 8 : 'auto',
										right: c[1] === 'r' ? 8 : 'auto',
										borderTopWidth: c[0] === 't' ? 1 : 0,
										borderBottomWidth: c[0] === 'b' ? 1 : 0,
										borderLeftWidth: c[1] === 'l' ? 1 : 0,
										borderRightWidth: c[1] === 'r' ? 1 : 0,
									}}
									aria-hidden="true"
								/>
							))}
							<div
								className="absolute inset-0 grid place-items-center text-white font-light leading-none"
								style={{
									fontSize: 'clamp(56px, 12vw, 96px)',
									letterSpacing: '-0.04em',
									textShadow: '0 4px 24px rgba(0,0,0,0.35)',
								}}
							>
								{profileInitials}
							</div>
							{/* Bottom corner serial */}
							<div className="absolute bottom-2 right-2.5 mono text-[8.5px] tracking-[0.14em] text-white/55 uppercase">
								IDX · {memberSerial.slice(-4)}
							</div>
						</div>
					</div>

					{/* Identity block */}
					<div className="col-span-12 md:col-span-5 flex flex-col justify-between">
						<div>
							<Tag kind="neon">
								{parentType} · {t('A’zo')}
							</Tag>
							<h1
								className="mt-3.5 text-[34px] md:text-[44px] font-light leading-[1.02] tracking-[-0.02em] text-ink"
								style={{ wordBreak: 'break-word' }}
							>
								{fullName}
							</h1>
							<div
								className="mono mt-3 text-[15px] md:text-[16px] tracking-[0.02em]"
								style={{ color: 'var(--ink-2)' }}
							>
								{phoneDisplay}
							</div>
							{primaryProfile?.email && (
								<div className="mono mt-1.5 text-[11.5px] text-muted truncate">
									{primaryProfile.email}
								</div>
							)}
						</div>

						<div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
							<span className="mono text-[10px] tracking-[0.14em] text-ink-2 uppercase">
								{orgName}
							</span>
							{branchName && (
								<>
									<span
										className="h-px w-4"
										style={{ background: 'var(--hairline-strong)' }}
										aria-hidden="true"
									/>
									<span className="mono text-[10px] tracking-[0.14em] text-muted uppercase">
										{branchName}
									</span>
								</>
							)}
						</div>
					</div>

					{/* Stamp stats */}
					<div className="col-span-12 md:col-span-3 grid grid-cols-3 md:grid-cols-1 gap-2">
						<StampTile
							label={t('Bolalar')}
							value={String(childrenCount).padStart(2, '0')}
							unit={t('ta')}
							emphasis="neon"
						/>
						<StampTile
							label={t('Holat')}
							value={t('Faol')}
							unit={t("a'zo")}
							emphasis="success"
						/>
						<StampTile
							label={t('Rol')}
							value={
								parentType === 'MOTHER'
									? t('Ona')
									: parentType === 'FATHER'
										? t('Ota')
										: t('Boshqa')
							}
							unit="L1"
						/>
					</div>
				</div>

				{/* Bottom strip: barcode + clearance */}
				<div
					className="flex items-center gap-4 border-t px-5 py-2.5"
					style={{ borderColor: 'var(--hairline)' }}
				>
					<div
						className="h-3 flex-1 opacity-50"
						style={{ background: BARCODE_BG }}
						aria-hidden="true"
					/>
					<span className="mono text-[10px] tracking-[0.14em] text-muted uppercase whitespace-nowrap">
						{t('Daraja')} L1 · {t('Foydalanish darajasi')}
					</span>
				</div>
			</div>

			{/* ───────────────────────────────────  CHANGE PASSWORD  ──────────────────── */}
			<ChangePasswordCard />

			{/* ─────────────────────────────────────  ROSTER  ────────────────────────── */}
			<section className="mt-6">
				<header className="flex items-end justify-between px-1 pb-3">
					<div>
						<Eyebrow>{t("Ro'yxatda")}</Eyebrow>
						<h2 className="mt-1 text-[22px] md:text-[26px] font-light tracking-tight text-ink">
							{t('Mening bolalarim')}
						</h2>
					</div>
					<span className="mono text-[10.5px] tracking-[0.12em] text-muted uppercase">
						{childrenCount.toString().padStart(2, '0')} · {t('Talaba')}
					</span>
				</header>

				<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
					{kids.map((k, idx) => {
						const isActive = k.id === activeKidId;
						const isDebt = k.status === 'WITH_DEBT';
						return (
							<div
								key={k.id}
								className="dossier-rise relative overflow-hidden rounded-xl border transition-colors"
								style={{
									background: isActive ? 'var(--neon-soft)' : 'var(--surface-3)',
									borderColor: isActive ? 'var(--neon-border)' : 'var(--hairline)',
									animationDelay: `${120 + idx * 80}ms`,
								}}
							>
								{/* Top mono index */}
								<div
									className="flex items-center justify-between border-b px-3.5 py-1.5"
									style={{ borderColor: 'var(--hairline)' }}
								>
									<span className="mono text-[9.5px] tracking-[0.14em] text-muted uppercase">
										N°{String(idx + 1).padStart(2, '0')} · #{k.id.slice(-6).toUpperCase()}
									</span>
									{isActive ? (
										<Tag kind="neon">{t('Faol tanlangan')}</Tag>
									) : (
										<span className="mono text-[9px] tracking-[0.14em] text-muted uppercase">
											{k.level || k.mode || '—'}
										</span>
									)}
								</div>

								<div className="flex items-stretch gap-3.5 px-3.5 py-3.5">
									{/* Avatar tile */}
									<div
										className="relative grid place-items-center shrink-0 rounded-lg overflow-hidden"
										style={{
											width: 64,
											height: 64,
											background: k.avatarBg,
											boxShadow: isActive
												? '0 8px 22px var(--neon-glow)'
												: '0 4px 12px rgba(0,0,0,0.25)',
										}}
									>
										<span
											className="text-white font-medium leading-none"
											style={{
												fontSize: 24,
												letterSpacing: '-0.02em',
												textShadow: '0 2px 8px rgba(0,0,0,0.3)',
											}}
										>
											{k.initials}
										</span>
									</div>

									{/* Identity */}
									<div className="min-w-0 flex-1 flex flex-col justify-between">
										<div className="flex items-baseline gap-2 flex-wrap">
											<span className="text-[15px] font-medium tracking-tight text-ink truncate">
												{k.fullName}
											</span>
											<span className="mono text-[10.5px] text-muted">
												{t('yosh')} {k.age || '—'}
											</span>
										</div>
										<div className="mt-1 mono text-[10.5px] tracking-[0.08em] text-ink-2 uppercase truncate">
											{k.branch}
										</div>
										<div className="mt-2 flex items-center gap-2">
											<span
												className="inline-block h-1.5 w-1.5 rounded-full"
												style={{
													background: isDebt ? 'var(--danger)' : 'var(--success)',
													boxShadow: isDebt
														? '0 0 6px var(--danger)'
														: '0 0 6px var(--success)',
												}}
												aria-hidden="true"
											/>
											<span
												className="mono text-[10px] tracking-[0.12em] uppercase"
												style={{
													color: isDebt ? 'var(--danger)' : 'var(--success)',
												}}
											>
												{isDebt ? t('Qarzdor') : t('Faol')}
											</span>
											{k.balance !== 0 && (
												<>
													<span
														className="mx-0.5 h-3 w-px"
														style={{ background: 'var(--hairline)' }}
														aria-hidden="true"
													/>
													<span className="mono text-[10.5px] text-ink-2">
														{k.balance.toLocaleString('ru-RU')}{' '}
														<span className="text-muted">UZS</span>
													</span>
												</>
											)}
										</div>
									</div>
								</div>
							</div>
						);
					})}
				</div>
			</section>

			{/* ─────────────────────────────────────  END SESSION  ────────────────────── */}
			<div className="dossier-rise mt-5" style={{ animationDelay: '420ms' }}>
				<button
					type="button"
					onClick={logout}
					className="group relative flex w-full items-center justify-between overflow-hidden rounded-xl border px-5 py-4 transition-colors hover:bg-[color:var(--danger-soft)]"
					style={{
						borderColor: 'var(--danger-border)',
						background: 'transparent',
					}}
				>
					<div className="flex items-center gap-3">
						<span
							className="inline-block h-1.5 w-1.5 rounded-full"
							style={{
								background: 'var(--danger)',
								boxShadow: '0 0 8px var(--danger)',
							}}
							aria-hidden="true"
						/>
						<Icon name="logout" size={15} color="var(--danger)" />
						<span
							className="mono text-[12px] font-semibold tracking-[0.18em] uppercase"
							style={{ color: 'var(--danger)' }}
						>
							{t('Sessiyani tugatish')} · {t('Chiqish')}
						</span>
					</div>
					<Icon
						name="arrow-r"
						size={14}
						color="var(--danger)"
						className="transition-transform group-hover:translate-x-1"
					/>
				</button>
			</div>

			<div className="mono pt-6 pb-2 text-center text-[10px] tracking-[0.14em] text-muted uppercase">
				EDUMON · v1.0.0 · BUILD 2026.05 · PARENT/L1
			</div>
		</div>
	);
}
