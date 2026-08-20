import {
	NotificationControllerUnreadCountRole,
	useNotificationControllerUnreadCount,
} from '@esm-front/shared';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../components/ui/icon';
import { Eyebrow } from '../components/ui/primitives';
import { LANGS, useApp } from '../store/app-store';
import { isInsideTelegram } from '@esm-front/shared/utils';

interface TopHeaderProps {
	title: string;
	subtitle: string;
}

export function TopHeader({ title, subtitle }: TopHeaderProps) {
	const { t, i18n } = useTranslation();
	const { theme, toggleTheme, debtState } = useApp();
	const navigate = useNavigate();
	const isDebt = debtState === 'debt';

	// Live unread-notification count drives the header bell badge.
	// Shares queryKey + params with Sidebar + MainLayout so React Query
	// dedupes into one network request across all three consumers.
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
	const hasUnread = unreadCount > 0;

	const [open, setOpen] = useState(false);
	const containerRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const firstItemRef = useRef<HTMLButtonElement>(null);

	const close = useCallback(() => {
		setOpen(false);
		// return focus to the trigger so keyboard users don't lose context
		queueMicrotask(() => triggerRef.current?.focus());
	}, []);

	useEffect(() => {
		if (!open) return;
		const onMouseDown = (e: MouseEvent) => {
			if (
				containerRef.current &&
				!containerRef.current.contains(e.target as Node)
			) {
				setOpen(false);
			}
		};
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') close();
		};
		document.addEventListener('mousedown', onMouseDown);
		document.addEventListener('keydown', onKeyDown);
		// move focus into the menu
		queueMicrotask(() => firstItemRef.current?.focus());
		return () => {
			document.removeEventListener('mousedown', onMouseDown);
			document.removeEventListener('keydown', onKeyDown);
		};
	}, [open, close]);

	const themeLabel = theme === 'dark' ? t('Yorug‘ rejim') : t('Qorong‘i rejim');

	// Inside Telegram, the bot title + close button already render above
	// our header. Dropping the eyebrow and shrinking padding avoids the
	// double-chrome stack and reclaims ~28px of vertical space. In a
	// normal browser we keep the original generous padding plus a
	// safe-area inset for iOS notches.
	const inTelegram = isInsideTelegram();

	return (
		<div
			className={
				inTelegram
					? 'sticky top-0 z-30 flex items-end justify-between border-b border-hairline px-4 pb-2 pt-2'
					: 'sticky top-0 z-30 flex items-end justify-between border-b border-hairline px-4 pb-3 md:px-9 md:pb-5 md:pt-7'
			}
			style={{
				background: 'var(--header-bg)',
				backdropFilter: 'blur(18px)',
				paddingTop: inTelegram
					? undefined
					: 'calc(env(safe-area-inset-top, 0px) + 1rem)',
			}}
		>
			<div className="min-w-0">
				{!inTelegram && <Eyebrow>{subtitle}</Eyebrow>}
				<div
					className={
						inTelegram
							? 'truncate text-[18px] font-light tracking-display text-ink'
							: 'mt-1 truncate text-[20px] font-light tracking-display text-ink md:text-[32px]'
					}
					style={{ letterSpacing: '-1.0px' }}
				>
					{title}
				</div>
			</div>

			<div className="flex items-center gap-2">
				<div ref={containerRef} className="relative">
					<button
						ref={triggerRef}
						type="button"
						onClick={() => setOpen((v) => !v)}
						className="grid h-10 w-10 place-items-center rounded-xl border border-hairline text-ink-2 transition-colors hover:text-ink"
						style={{ background: 'var(--surface)' }}
						aria-label={t('Til')}
						aria-haspopup="listbox"
						aria-expanded={open}
					>
						<Icon name="globe" size={16} />
					</button>
					{open && (
						<div
							role="listbox"
							aria-label={t('Til')}
							className="absolute right-0 top-12 z-40 w-[180px] overflow-hidden rounded-xl border border-hairline animate-fade-in"
							style={{
								background: 'var(--dropdown-bg)',
								backdropFilter: 'blur(18px)',
								boxShadow: 'var(--dropdown-shadow)',
							}}
						>
							{LANGS.map((l, idx) => {
								const on = l.id === i18n.language;
								return (
									<button
										ref={idx === 0 ? firstItemRef : null}
										type="button"
										key={l.id}
										role="option"
										aria-selected={on}
										onClick={() => {
											i18n.changeLanguage(l.id);
											close();
										}}
										className="flex w-full items-center justify-between border-none bg-transparent px-3.5 py-2.5 text-left transition-colors hover:bg-white/5 focus:bg-white/5 focus:outline-none"
									>
										<div>
											<div
												className="text-[13px]"
												style={{
													color: on ? 'var(--neon)' : 'var(--ink)',
													fontWeight: on ? 600 : 500,
												}}
											>
												{l.label}
											</div>
											<div className="mono text-[10px] text-muted">{l.native}</div>
										</div>
										{on && (
											<Icon name="check" size={14} color="var(--neon)" strokeWidth={2} />
										)}
									</button>
								);
							})}
						</div>
					)}
				</div>

				<button
					type="button"
					onClick={toggleTheme}
					className="grid h-10 w-10 place-items-center rounded-xl border border-hairline text-ink-2 transition-colors hover:text-ink"
					style={{ background: 'var(--surface)' }}
					aria-label={themeLabel}
					title={themeLabel}
					aria-pressed={theme === 'light'}
				>
					<Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
				</button>

				<style>{`
					@keyframes top-bell-pulse {
						0%, 100% { transform: scale(1); opacity: 1; }
						50% { transform: scale(1.4); opacity: 0.65; }
					}
					.top-bell-dot {
						animation: top-bell-pulse 1.6s ease-in-out infinite;
					}
				`}</style>
				<button
					type="button"
					onClick={() => navigate('/notifications')}
					className="relative grid h-10 w-10 place-items-center rounded-xl border border-hairline text-ink-2 transition-colors hover:text-ink"
					style={{ background: 'var(--surface)' }}
					aria-label={t('Bildirishnomalar')}
				>
					<Icon name="bell" size={16} />
					{hasUnread && (
						<span
							aria-hidden="true"
							className="top-bell-dot absolute right-2 top-2 h-1.5 w-1.5 rounded-full"
							style={{
								background: 'var(--neon)',
								boxShadow: '0 0 6px var(--neon-glow)',
							}}
						/>
					)}
					{hasUnread && (
						<span className="sr-only">
							{unreadCount} {t("o'qilmagan")}
						</span>
					)}
				</button>

				{isDebt && (
					<button
						type="button"
						onClick={() => navigate('/finance')}
						className="btn-primary hidden sm:inline-flex h-10"
					>
						<Icon name="card" size={14} strokeWidth={2.2} />
						<span>{t("Hozir to'lash")}</span>
					</button>
				)}
			</div>
		</div>
	);
}
