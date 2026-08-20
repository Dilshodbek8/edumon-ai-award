import {
	NotificationControllerUnreadCountRole,
	useNotificationControllerUnreadCount,
} from '@esm-front/shared';
import { useTranslation } from 'react-i18next';
import { NavLink, useLocation } from 'react-router-dom';
import { Avatar, Eyebrow } from '../components/ui/primitives';
import { Icon, type IconName } from '../components/ui/icon';
import { useParentLogout } from '../hooks/use-parent-logout';
import { useApp } from '../store/app-store';

// `+998901234567` -> `+998 90 123 45 67`. Falls back to the raw input
// when it doesn't match the Uzbekistan E.164 shape (length 13, starts with +998).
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
	// Phone fallback: last 2 digits.
	const digits = phone?.replace(/\D/g, '') ?? '';
	return digits.slice(-2) || '·';
}

interface NavItem {
	to: string;
	label: string;
	icon: IconName;
	badge?: { value: string; color: string };
}

export function Sidebar() {
	const { t } = useTranslation();
	const { kids, activeKidId, setActiveKidId, parentInfo, debtState } = useApp();
	const logout = useParentLogout();
	const location = useLocation();
	const onProfile = location.pathname === '/profile';

	// Prefer the auth User's first/last name; fall back to the first per-branch
	// parent profile (which is populated by the registration helper); finally
	// fall back to the phone so the card never reads empty.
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

	// Live unread-notification count drives the bell badge. Shared
	// queryKey with MainLayout's subtitle hook → React Query dedupes,
	// one network call per stale window for both consumers.
	const { data: unreadResponse } = useNotificationControllerUnreadCount<{
		count: number;
	}>(
		{ role: NotificationControllerUnreadCountRole.PARENT },
		{
			query: {
				staleTime: 15_000,
				refetchOnWindowFocus: true,
			},
		},
	);
	const unreadCount = unreadResponse?.count ?? 0;

	const items: NavItem[] = [
		{ to: '/', label: t('Bosh sahifa'), icon: 'home' },
		{ to: '/schedule', label: t('Jadval'), icon: 'calendar' },
		{ to: '/progress', label: t('Natijalar'), icon: 'chart' },
		{ to: '/homework', label: t('Vazifalar'), icon: 'doc' },
		{
			to: '/finance',
			label: t('Moliya'),
			icon: 'wallet',
			// Badge appears ONLY when the active child carries a debt
			// (mapped from financial_status / negative balance in app-store).
			// Cleared the moment the balance is settled. WITH_DISCOUNT and
			// fully-paid states both suppress the badge.
			...(debtState === 'debt' && {
				badge: { value: '!', color: 'var(--danger)' },
			}),
		},
		{
			to: '/notifications',
			label: t('Bildirishnomalar'),
			icon: 'bell',
			...(unreadCount > 0 && {
				badge: {
					value: unreadCount > 99 ? '99+' : String(unreadCount),
					color: 'var(--neon)',
				},
			}),
		},
	];

	return (
		<aside
			className="hidden md:flex sticky top-0 h-screen w-[248px] shrink-0 flex-col border-r border-hairline px-3.5 py-5 overflow-y-auto"
			style={{ background: 'var(--sidebar-bg)', backdropFilter: 'blur(20px)' }}
		>
			<NavLink
				to="/"
				aria-label={t('Bosh sahifa')}
				className="flex items-center gap-2.5 px-2 pb-5 outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--neon-border-strong)] rounded-md"
			>
				<div
					className="grid h-[36px] w-[36px] place-items-center overflow-hidden rounded-[11px]"
					style={{
						background: '#fff',
						boxShadow: '0 8px 22px var(--neon-glow)',
					}}
				>
					<img
						src="/images/logo-icon.png"
						alt="ESM"
						className="h-full w-full object-contain"
					/>
				</div>
				<div>
					<div className="text-[13.5px] font-semibold tracking-tight text-ink">
						{t('Edumon')}
					</div>
					<div className="mono text-[9.5px] tracking-[0.05em] text-muted">
						YUNUSOBOD · CHILONZOR
					</div>
				</div>
			</NavLink>

			<div className="mb-4">
				<Eyebrow className="mb-2 px-2">{t('Bolalar')}</Eyebrow>
				<div className="flex flex-col gap-1">
					{kids.map((k) => {
						const on = activeKidId === k.id;
						return (
							<button
								type="button"
								key={k.id}
								onClick={() => setActiveKidId(k.id)}
								className="flex items-center gap-2.5 rounded-[10px] border px-2 py-1.5 text-left transition-colors"
								style={{
									background: on ? 'var(--neon-soft)' : 'transparent',
									borderColor: on ? 'var(--neon-border)' : 'transparent',
									color: on ? 'var(--ink)' : 'var(--ink-2)',
								}}
							>
								<Avatar initials={k.initials} bg={k.avatarBg} size={28} ring={on} />
								<div className="min-w-0 flex-1">
									<div
										className="truncate text-[12.5px] tracking-tight"
										style={{ fontWeight: on ? 600 : 500 }}
									>
										{k.fullName}
									</div>
									<div className="mono truncate text-[9.5px] text-muted">
										{k.courseShort} · {k.branch}
									</div>
								</div>
								{k.status === 'WITH_DEBT' && (
									<span
										className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
										style={{
											background: 'var(--danger)',
											boxShadow: '0 0 6px var(--danger)',
										}}
									/>
								)}
							</button>
						);
					})}
				</div>
			</div>

			<div className="flex flex-col gap-0.5">
				<Eyebrow className="mb-1.5 px-2">{t("Bo'limlar")}</Eyebrow>
				{items.map((it) => (
					<NavLink
						key={it.to}
						to={it.to}
						end={it.to === '/'}
						className="relative flex items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left transition-colors"
					>
						{({ isActive }) => (
							<>
								{isActive && (
									<span
										className="absolute -left-3.5 top-2 bottom-2 w-0.5 rounded-sm"
										style={{
											background: 'var(--neon)',
											boxShadow: '0 0 8px var(--neon-glow)',
										}}
									/>
								)}
								<span
									className="grid h-7 w-7 place-items-center rounded-md"
									style={{
										background: isActive ? 'var(--neon-soft-2)' : 'transparent',
									}}
								>
									<Icon
										name={it.icon}
										size={16}
										color={isActive ? 'var(--neon)' : 'var(--muted)'}
										strokeWidth={isActive ? 2 : 1.7}
									/>
								</span>
								<span
									className="flex-1 text-[13px] tracking-tight"
									style={{
										color: isActive ? 'var(--ink)' : 'var(--ink-2)',
										fontWeight: isActive ? 600 : 500,
									}}
								>
									{it.label}
								</span>
								{it.badge && (
									<span
										className="mono text-[10px] font-semibold"
										style={{ color: it.badge.color }}
									>
										{it.badge.value}
									</span>
								)}
							</>
						)}
					</NavLink>
				))}
			</div>

			<div className="flex-1" />

			<Eyebrow className="mb-1.5 px-2">{t('Hisob')}</Eyebrow>

			<div
				className="relative flex items-center gap-1 rounded-xl border px-2 py-2.5 transition-colors"
				style={{
					background: onProfile ? 'var(--neon-soft)' : 'var(--surface-3)',
					borderColor: onProfile ? 'var(--neon-border)' : 'var(--hairline)',
				}}
			>
				{onProfile && (
					<span
						className="absolute -left-3.5 top-2 bottom-2 w-0.5 rounded-sm"
						style={{
							background: 'var(--neon)',
							boxShadow: '0 0 8px var(--neon-glow)',
						}}
					/>
				)}
				<NavLink
					to="/profile"
					end
					aria-label={t('Profil')}
					className="group flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-1 py-0.5 outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--neon-border-strong)]"
				>
					<Avatar initials={profileInitials} size={32} ring={onProfile} />
					<div className="min-w-0 flex-1">
						<div className="truncate text-[12.5px] font-semibold tracking-tight text-ink">
							{fullName}
						</div>
						<div className="mono truncate text-[9.5px] text-muted">
							{phoneDisplay}
						</div>
					</div>
					<Icon
						name="chev-r"
						size={13}
						color={onProfile ? 'var(--neon)' : 'var(--muted)'}
						className={`transition-opacity ${
							onProfile ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
						}`}
					/>
				</NavLink>
				<span
					className="mx-0.5 h-6 w-px shrink-0"
					style={{ background: 'var(--hairline)' }}
					aria-hidden="true"
				/>
				<button
					type="button"
					onClick={logout}
					className="shrink-0 border-none bg-transparent p-1.5 text-muted transition-colors hover:text-[color:var(--danger)]"
					aria-label={t('Chiqish')}
					title={t('Chiqish')}
				>
					<Icon name="logout" size={15} />
				</button>
			</div>
		</aside>
	);
}
