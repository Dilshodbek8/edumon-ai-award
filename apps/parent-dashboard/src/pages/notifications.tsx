import {
	getNotificationControllerListQueryKey,
	getNotificationControllerUnreadCountQueryKey,
	NotificationControllerListRole,
	NotificationControllerUnreadCountRole,
	useAuthControllerVerifyTelegramVerificationData,
	useNotificationControllerList,
	useNotificationControllerMarkAllSeen,
	useNotificationControllerMarkSeen,
	useTelegramControllerGenerateVerificationUrl,
} from '@esm-front/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../components/ui/icon';
import { Eyebrow, Glass } from '../components/ui/primitives';
import { useParentStore } from '../store/use-parent-store';

type NotificationRow = {
	id: string;
	type: string;
	title: string;
	body: string;
	payload?: Record<string, unknown> | null;
	seen: boolean;
	seen_at?: string | null;
	created_at: string;
};

type NotificationListResponse = {
	data: NotificationRow[];
	total: number;
	page: number;
	take: number;
};

function formatRelativeTime(iso: string): string {
	const dt = new Date(iso);
	const diffMs = Date.now() - dt.getTime();
	const minutes = Math.floor(diffMs / 60_000);
	if (minutes < 1) return 'hozir';
	if (minutes < 60) return `${minutes} daq oldin`;
	const hours = Math.floor(minutes / 60);
	if (hours < 24) return `${hours} soat oldin`;
	const days = Math.floor(hours / 24);
	if (days < 7) return `${days} kun oldin`;
	return dt.toLocaleDateString();
}

function maskPhone(phone: string): string {
	const digits = phone.replace(/\D/g, '');
	if (digits.length < 4) return phone;
	const last2 = digits.slice(-2);
	const prev2 = digits.slice(-4, -2);
	return `+998·∗∗·∗∗∗·${prev2}·${last2}`;
}

export default function NotificationsPage() {
	const { t } = useTranslation();
	const parentInfo = useParentStore((s) => s.parentInfo);
	const setParentInfo = useParentStore((s) => s.setParentInfo);
	const queryClient = useQueryClient();

	const bound = Boolean(parentInfo?.telegram_chat_id);
	const boundPhone = parentInfo?.telegram_phone_number ?? null;
	const parentId = parentInfo?.parent_profiles?.[0]?.id;

	const [modalStep, setModalStep] = useState<
		'closed' | 'phone' | 'otp' | 'done'
	>('closed');

	return (
		<div className="grid grid-cols-1 gap-3 px-3 pb-4 pt-3 md:gap-3.5 md:p-9 lg:grid-cols-[1.4fr_1fr]">
			{/* Mobile order: Telegram bind card sits ABOVE the feed (it's the
			    primary CTA when not yet bound). Desktop puts it in the right
			    column via the lg:order-2 below. */}
			<div className="order-1 lg:order-2">
				<TelegramBindCard
					bound={bound}
					boundPhone={boundPhone}
					disabled={!parentId}
					onEngage={() => setModalStep('phone')}
				/>
			</div>

			<div className="order-2 lg:order-1">
				<NotificationFeed />
			</div>

			{modalStep !== 'closed' && parentId && (
				<TelegramBindModal
					parentId={parentId}
					initialPhone={parentInfo?.phone_number ?? ''}
					step={modalStep}
					setStep={setModalStep}
					onBound={(phone, chatId) => {
						if (parentInfo) {
							setParentInfo({
								...parentInfo,
								telegram_chat_id: chatId ?? 'bound',
								telegram_phone_number: phone,
							});
						}
						queryClient.invalidateQueries({
							predicate: (q) => {
								const k = q.queryKey?.[0];
								return (
									typeof k === 'string' &&
									(k.includes('auth') || k === 'parent-children')
								);
							},
						});
					}}
				/>
			)}
		</div>
	);
}

function TelegramBindCard({
	bound,
	boundPhone,
	disabled,
	onEngage,
}: {
	bound: boolean;
	boundPhone: string | null;
	disabled: boolean;
	onEngage: () => void;
}) {
	const { t } = useTranslation();

	return (
		<Glass padding={26}>
			<style>{`
				@keyframes tg-airplane-drift {
					0%, 100% { transform: translateY(0) rotate(-8deg); }
					50% { transform: translateY(-4px) rotate(-8deg); }
				}
				@keyframes tg-pulse-dot {
					0%, 100% { opacity: 0.45; transform: scale(1); }
					50% { opacity: 1; transform: scale(1.2); }
				}
				.tg-card-glyph {
					animation: tg-airplane-drift 5.5s ease-in-out infinite;
					transform-origin: center;
				}
				.tg-status-dot { animation: tg-pulse-dot 2.2s ease-in-out infinite; }
				.tg-toggle-knob { transition: transform 260ms cubic-bezier(.4,.0,.2,1), background 200ms ease; }
				.tg-toggle-track { transition: background 240ms ease, box-shadow 240ms ease; }
			`}</style>
			<div className="flex items-start gap-4">
				<div
					className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl"
					style={{
						background: bound ? 'var(--neon-soft-2)' : 'var(--surface-3)',
						border: `1px solid ${bound ? 'var(--neon-border-strong)' : 'var(--hairline)'}`,
					}}
				>
					<svg
						className="tg-card-glyph"
						viewBox="0 0 32 32"
						width={28}
						height={28}
						fill="none"
						stroke={bound ? 'var(--neon)' : 'var(--ink-2)'}
						strokeWidth={1.4}
						strokeLinejoin="round"
						strokeLinecap="round"
						aria-hidden="true"
					>
						<path d="M3 16 L29 4 L24 28 L17 20 L23 9 L12 19 L3 16Z" />
						<path d="M17 20 L13 26" strokeDasharray="1 2" />
					</svg>
				</div>
				<div className="min-w-0 flex-1">
					<Eyebrow>{t('Telegram bildirishnomalari')}</Eyebrow>
					<div
						className="mt-1.5 text-[13.5px] leading-snug"
						style={{ color: 'var(--ink-2)' }}
					>
						{t('Hisobingizni Telegram botiga ulang.')}
					</div>
					<div className="mono mt-3.5 flex items-center gap-2 text-[10.5px]">
						<span
							className="tg-status-dot inline-block h-1.5 w-1.5 rounded-full"
							style={{
								background: bound ? 'var(--neon)' : 'var(--ink-2)',
								boxShadow: bound ? '0 0 6px var(--neon-glow)' : 'none',
							}}
						/>
						<span
							style={{
								letterSpacing: '0.18em',
								color: bound ? 'var(--neon)' : 'var(--muted)',
								fontVariantNumeric: 'tabular-nums',
							}}
						>
							{bound ? t('BOG‘LANGAN') : t('BOG‘LANMAGAN')}
						</span>
						{bound && boundPhone && (
							<span
								style={{
									color: 'var(--ink-2)',
									letterSpacing: '0.06em',
									fontVariantNumeric: 'tabular-nums',
								}}
							>
								·&nbsp;{maskPhone(boundPhone)}
							</span>
						)}
					</div>
				</div>
				<button
					type="button"
					disabled={disabled || bound}
					onClick={onEngage}
					aria-label={t('Telegram bildirishnomalari')}
					className="tg-toggle-track relative h-7 w-12 shrink-0 rounded-full"
					style={{
						background: bound ? 'var(--neon)' : 'var(--hairline-strong)',
						boxShadow: bound ? '0 0 10px var(--neon-glow)' : 'none',
						cursor: disabled ? 'not-allowed' : 'pointer',
						opacity: disabled ? 0.5 : 1,
					}}
				>
					<span
						className="tg-toggle-knob absolute top-1 h-5 w-5 rounded-full"
						style={{
							left: 2,
							background: '#fff',
							transform: bound ? 'translateX(20px)' : 'translateX(0)',
							boxShadow: '0 1px 3px rgba(0,0,0,.25)',
						}}
					/>
				</button>
			</div>
			{bound && (
				<div
					className="mono mt-4 rounded-lg border px-3 py-2 text-[10px]"
					style={{
						background: 'var(--surface-3)',
						borderColor: 'var(--hairline)',
						color: 'var(--muted)',
						letterSpacing: '0.04em',
					}}
				>
					{t('Uzish uchun botga /stop yuboring.')}
				</div>
			)}
		</Glass>
	);
}

function TelegramBindModal({
	parentId,
	initialPhone,
	step,
	setStep,
	onBound,
}: {
	parentId: string;
	initialPhone: string;
	step: 'closed' | 'phone' | 'otp' | 'done';
	setStep: (s: 'closed' | 'phone' | 'otp' | 'done') => void;
	onBound: (phone: string, chatId: string | null) => void;
}) {
	const { t } = useTranslation();
	const [phone, setPhone] = useState(initialPhone || '');
	const [otp, setOtp] = useState<string[]>(['', '', '', '', '']);
	const [otpErr, setOtpErr] = useState(false);
	const [pending, setPending] = useState(false);
	const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
	const cellsRef = useRef<HTMLDivElement | null>(null);
	const phoneInputRef = useRef<HTMLInputElement | null>(null);

	const { mutate: generateUrl } = useTelegramControllerGenerateVerificationUrl();
	const { mutate: verify } = useAuthControllerVerifyTelegramVerificationData();

	useEffect(() => {
		if (step === 'otp') {
			setTimeout(() => otpRefs.current[0]?.focus(), 280);
		} else if (step === 'phone') {
			setTimeout(() => phoneInputRef.current?.focus(), 280);
		}
	}, [step]);

	const close = () => {
		setStep('closed');
		setOtp(['', '', '', '', '']);
		setOtpErr(false);
	};

	const phoneOk = /^\+?\d{12}$/.test(phone.replace(/\s|-|\(|\)/g, ''));

	const submitPhone = () => {
		if (!phoneOk || pending) return;
		setPending(true);
		const normalized = phone.startsWith('+') ? phone : `+${phone}`;
		generateUrl(
			{
				data: { phoneNumber: normalized, parent_id: parentId },
			},
			{
				onSuccess: (response) => {
					const url = response as unknown as string;
					if (url) {
						window.open(url, 'authWindow', 'width=500,height=600');
						setStep('otp');
					}
					setPending(false);
				},
				onError: () => setPending(false),
			},
		);
	};

	const submitOtp = (code: string) => {
		if (code.length !== 5 || pending) return;
		setPending(true);
		const normalized = phone.startsWith('+') ? phone : `+${phone}`;
		verify(
			{
				data: { code, phoneNumber: normalized, parentId },
			},
			{
				onSuccess: () => {
					setPending(false);
					setStep('done');
					setTimeout(() => {
						onBound(normalized, null);
						close();
					}, 1200);
				},
				onError: () => {
					setPending(false);
					setOtpErr(true);
					if (cellsRef.current) {
						cellsRef.current.classList.remove('tg-otp-shake');
						void cellsRef.current.offsetWidth;
						cellsRef.current.classList.add('tg-otp-shake');
					}
					setTimeout(() => {
						setOtp(['', '', '', '', '']);
						setOtpErr(false);
						otpRefs.current[0]?.focus();
					}, 480);
				},
			},
		);
	};

	const onOtpInput = (idx: number, raw: string) => {
		const v = raw.replace(/\D/g, '').slice(-1);
		const next = [...otp];
		next[idx] = v;
		setOtp(next);
		if (v && idx < 4) otpRefs.current[idx + 1]?.focus();
		const joined = next.join('');
		if (joined.length === 5 && next.every((c) => c)) submitOtp(joined);
	};

	const onOtpKeyDown = (
		idx: number,
		e: React.KeyboardEvent<HTMLInputElement>,
	) => {
		if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
			otpRefs.current[idx - 1]?.focus();
		}
	};

	const onOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
		const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 5);
		if (!text) return;
		e.preventDefault();
		const next = text.split('').concat(['', '', '', '', '']).slice(0, 5);
		setOtp(next);
		const lastIdx = Math.min(text.length - 1, 4);
		otpRefs.current[lastIdx]?.focus();
		if (text.length === 5) submitOtp(text);
	};

	return (
		<div
			role="dialog"
			aria-modal="true"
			onClick={close}
			style={{
				position: 'fixed',
				inset: 0,
				background: 'rgba(6, 9, 18, 0.72)',
				backdropFilter: 'blur(10px)',
				WebkitBackdropFilter: 'blur(10px)',
				zIndex: 100,
				display: 'grid',
				placeItems: 'center',
				padding: 16,
				animation: 'tg-scrim-in 220ms ease forwards',
			}}
		>
			<style>{`
				@keyframes tg-scrim-in {
					from { opacity: 0; }
					to { opacity: 1; }
				}
				@keyframes tg-modal-stamp {
					0% { opacity: 0; transform: scale(1.06); }
					100% { opacity: 1; transform: scale(1); }
				}
				@keyframes tg-step-in {
					from { opacity: 0; transform: translateX(20px); }
					to { opacity: 1; transform: translateX(0); }
				}
				@keyframes tg-otp-fill-scan {
					0% { transform: translateY(-100%); opacity: 0; }
					35% { opacity: 1; }
					100% { transform: translateY(120%); opacity: 0; }
				}
				@keyframes tg-shake {
					0%, 100% { transform: translateX(0); }
					12% { transform: translateX(-8px); }
					26% { transform: translateX(7px); }
					40% { transform: translateX(-5px); }
					54% { transform: translateX(4px); }
					68% { transform: translateX(-2px); }
					82% { transform: translateX(1px); }
				}
				@keyframes tg-stamp-up {
					0% { opacity: 0; transform: translateY(40px) scale(0.9); }
					15% { opacity: 1; transform: translateY(0) scale(1); }
					85% { opacity: 1; transform: translateY(0) scale(1); }
					100% { opacity: 0; transform: translateY(-12px) scale(0.96); }
				}
				.tg-modal {
					animation: tg-modal-stamp 240ms cubic-bezier(.2,.9,.2,1) forwards;
				}
				.tg-step { animation: tg-step-in 280ms cubic-bezier(.2,.9,.2,1) forwards; }
				.tg-otp-cell { position: relative; overflow: hidden; }
				.tg-otp-cell-filled::after {
					content: '';
					position: absolute;
					inset: 0;
					background: linear-gradient(180deg, transparent 0%, var(--neon-glow) 50%, transparent 100%);
					animation: tg-otp-fill-scan 220ms ease forwards;
					pointer-events: none;
				}
				.tg-otp-shake { animation: tg-shake 480ms cubic-bezier(.36,.07,.19,.97); }
				.tg-stamp {
					animation: tg-stamp-up 1200ms ease forwards;
				}
			`}</style>
			<div
				className="tg-modal"
				onClick={(e) => e.stopPropagation()}
				role="document"
				style={{
					position: 'relative',
					width: 'min(420px, 100%)',
					background:
						'linear-gradient(180deg, rgba(20, 26, 38, 0.96) 0%, rgba(14, 18, 28, 0.96) 100%)',
					border: '1px solid var(--hairline)',
					borderRadius: 22,
					padding: 28,
					boxShadow:
						'0 30px 90px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,0.03) inset',
					overflow: 'hidden',
				}}
			>
				<div
					aria-hidden="true"
					style={{
						position: 'absolute',
						top: -120,
						right: -120,
						width: 240,
						height: 240,
						background:
							'radial-gradient(circle, var(--neon-soft-2) 0%, transparent 65%)',
						filter: 'blur(20px)',
						pointerEvents: 'none',
					}}
				/>
				<button
					type="button"
					onClick={close}
					aria-label="Close"
					className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full"
					style={{
						background: 'var(--surface-3)',
						border: '1px solid var(--hairline)',
						color: 'var(--ink-2)',
					}}
				>
					<Icon name="x" size={14} />
				</button>

				{step === 'phone' && (
					<div className="tg-step relative">
						<Eyebrow style={{ letterSpacing: '0.18em' }}>{t('TELEGRAM')}</Eyebrow>
						<div
							className="mt-1.5 text-[20px] font-light leading-tight tracking-tight"
							style={{ color: 'var(--ink)' }}
						>
							{t('Telefon raqamingizni kiriting')}
						</div>
						<div
							className="mt-1 text-[12.5px] leading-snug"
							style={{ color: 'var(--ink-2)' }}
						>
							{t('Bot orqali tasdiqlash uchun raqamingizni yuboring.')}
						</div>

						<div
							className="mt-6 flex items-center rounded-xl border"
							style={{
								background: 'var(--surface-3)',
								borderColor: 'var(--hairline-strong)',
								padding: '14px 16px',
							}}
						>
							<span
								className="pr-3"
								style={{
									fontFamily: 'Georgia, serif',
									fontStyle: 'italic',
									fontSize: 16,
									color: 'var(--ink-2)',
									letterSpacing: '0.03em',
								}}
							>
								+998
							</span>
							<input
								ref={phoneInputRef}
								type="tel"
								inputMode="numeric"
								value={phone.replace(/^\+?998/, '')}
								onChange={(e) =>
									setPhone(`+998${e.target.value.replace(/\D/g, '').slice(0, 9)}`)
								}
								placeholder="90 123 45 67"
								className="mono flex-1 bg-transparent text-[18px] tracking-[0.08em] outline-none"
								style={{
									color: 'var(--ink)',
									fontVariantNumeric: 'tabular-nums',
									minWidth: 0,
								}}
							/>
						</div>

						<button
							type="button"
							disabled={!phoneOk || pending}
							onClick={submitPhone}
							className="mt-5 w-full rounded-xl py-3.5 text-[13.5px] font-semibold tracking-wide transition-colors"
							style={{
								background: phoneOk ? 'var(--neon)' : 'var(--hairline-strong)',
								color: phoneOk ? '#06121a' : 'var(--muted)',
								cursor: phoneOk && !pending ? 'pointer' : 'not-allowed',
								boxShadow: phoneOk ? '0 0 22px var(--neon-glow)' : 'none',
							}}
						>
							{pending ? t('Yuborilmoqda…') : t('Botga yo‘naltirish')}
						</button>
					</div>
				)}

				{step === 'otp' && (
					<div className="tg-step relative">
						<Eyebrow style={{ letterSpacing: '0.18em' }}>{t('TASDIQLASH')}</Eyebrow>
						<div
							className="mt-1.5 text-[20px] font-light leading-tight tracking-tight"
							style={{ color: 'var(--ink)' }}
						>
							{t('Tasdiqlash kodini kiriting')}
						</div>
						<div
							className="mt-1 text-[12.5px] leading-snug"
							style={{ color: 'var(--ink-2)' }}
						>
							{t('Bot sizga 5 raqamli kod yuboradi.')}
						</div>

						<div ref={cellsRef} className="mt-6 flex justify-between gap-2">
							{otp.map((d, i) => (
								<div
									key={`otp-cell-${i}`}
									className={`tg-otp-cell grid h-14 w-12 place-items-center rounded-xl border ${d ? 'tg-otp-cell-filled' : ''}`}
									style={{
										background: 'var(--surface-3)',
										borderColor: otpErr
											? 'var(--danger-border, #ff5d6c)'
											: d
												? 'var(--neon-border-strong)'
												: 'var(--hairline)',
										transition: 'border-color 220ms ease',
									}}
								>
									<input
										ref={(el) => {
											otpRefs.current[i] = el;
										}}
										type="text"
										inputMode="numeric"
										maxLength={1}
										value={d}
										onChange={(e) => onOtpInput(i, e.target.value)}
										onKeyDown={(e) => onOtpKeyDown(i, e)}
										onPaste={onOtpPaste}
										className="mono h-full w-full bg-transparent text-center text-[22px] outline-none"
										style={{
											color: otpErr ? 'var(--danger, #ff5d6c)' : 'var(--ink)',
											fontVariantNumeric: 'tabular-nums',
											caretColor: 'var(--neon)',
										}}
									/>
								</div>
							))}
						</div>

						{otpErr && (
							<div
								className="mt-3 text-center text-[12px]"
								style={{ color: 'var(--danger, #ff5d6c)' }}
							>
								{t('Noto‘g‘ri kod')}
							</div>
						)}

						<button
							type="button"
							onClick={() => setStep('phone')}
							className="mono mt-5 block w-full text-center text-[10.5px] tracking-[0.18em]"
							style={{ color: 'var(--muted)' }}
						>
							{t('RAQAMNI O‘ZGARTIRISH')}
						</button>
					</div>
				)}

				{step === 'done' && (
					<div className="relative grid place-items-center py-14">
						<div
							className="tg-stamp"
							style={{
								padding: '14px 28px',
								border: '2px solid var(--neon)',
								borderRadius: 8,
								letterSpacing: '0.32em',
								color: 'var(--neon)',
								fontSize: 18,
								fontWeight: 700,
								boxShadow: '0 0 30px var(--neon-glow)',
								textShadow: '0 0 8px var(--neon-glow)',
							}}
						>
							{t('TASDIQLANDI')}
						</div>
					</div>
				)}
			</div>
		</div>
	);
}

function NotificationFeed() {
	const { t } = useTranslation();
	const queryClient = useQueryClient();
	const role = NotificationControllerListRole.PARENT;
	const { data, isLoading, isError } =
		useNotificationControllerList<NotificationListResponse>(
			{
				role,
				take: '50',
				page: '1',
			},
			{
				query: {
					staleTime: 30_000,
					refetchOnWindowFocus: true,
				},
			},
		);

	const items = data?.data ?? [];
	const hasUnread = items.some((n) => !n.seen);

	const { mutate: markSeen } = useNotificationControllerMarkSeen();
	const { mutate: markAllSeen, isPending: markingAll } =
		useNotificationControllerMarkAllSeen();

	const invalidate = () => {
		const listKey = getNotificationControllerListQueryKey({
			role,
			take: '50',
			page: '1',
		});
		const unreadCountKey = getNotificationControllerUnreadCountQueryKey({
			role: NotificationControllerUnreadCountRole.PARENT,
		});
		queryClient.invalidateQueries({ queryKey: listKey });
		// Also drop the badge/header subtitle cache so Sidebar +
		// MainLayout reflect the new unread count immediately after
		// mark-seen / mark-all-seen.
		queryClient.invalidateQueries({ queryKey: unreadCountKey });
	};

	const onRowClick = (n: NotificationRow) => {
		if (n.seen) return;
		markSeen({ id: n.id }, { onSettled: invalidate });
	};

	const onMarkAll = () => {
		if (!hasUnread || markingAll) return;
		markAllSeen(
			{ data: { role } },
			{
				onSettled: invalidate,
			},
		);
	};

	if (isLoading) {
		return (
			<div className="space-y-2">
				{[0, 1, 2].map((i) => (
					<Glass key={i} padding={16}>
						<div className="flex gap-3">
							<div
								className="h-9 w-9 shrink-0 rounded-full"
								style={{ background: 'var(--surface-3)' }}
							/>
							<div className="flex-1 space-y-2">
								<div
									className="h-3 w-1/2 rounded"
									style={{ background: 'var(--surface-3)' }}
								/>
								<div
									className="h-3 w-3/4 rounded"
									style={{ background: 'var(--surface-3)' }}
								/>
							</div>
						</div>
					</Glass>
				))}
			</div>
		);
	}

	if (isError) {
		return (
			<Glass padding={20}>
				<div
					className="text-center text-[12.5px]"
					style={{ color: 'var(--ink-2)' }}
				>
					{t("Yuklab bo'lmadi")}
				</div>
			</Glass>
		);
	}

	if (items.length === 0) {
		return (
			<Glass padding={28}>
				<div className="grid place-items-center gap-3 text-center">
					<div
						className="grid h-12 w-12 place-items-center rounded-full"
						style={{ background: 'var(--surface-3)' }}
					>
						<Icon name="bell" size={20} color="var(--ink-2)" />
					</div>
					<Eyebrow style={{ letterSpacing: '0.18em' }}>
						{t('Bildirishnomalar')}
					</Eyebrow>
					<div className="text-[13px]" style={{ color: 'var(--ink-2)' }}>
						{t("Bildirishnomalar yo'q")}
					</div>
				</div>
			</Glass>
		);
	}

	return (
		<div className="space-y-2">
			<div className="mb-1 flex items-center justify-between">
				<Eyebrow style={{ letterSpacing: '0.18em' }}>
					{t('Bildirishnomalar')} · {items.filter((n) => !n.seen).length}/
					{items.length}
				</Eyebrow>
				<button
					type="button"
					onClick={onMarkAll}
					disabled={!hasUnread || markingAll}
					className="mono text-[10px] tracking-[0.16em] uppercase transition-colors"
					style={{
						color: hasUnread ? 'var(--neon)' : 'var(--muted)',
						cursor: hasUnread && !markingAll ? 'pointer' : 'default',
						textShadow: hasUnread ? '0 0 8px var(--neon-glow)' : 'none',
					}}
				>
					{t("Hammasini o'qildi deb belgilash")}
				</button>
			</div>
			{items.map((n) => (
				<Glass
					key={n.id}
					padding={16}
					onClick={() => onRowClick(n)}
					style={{
						cursor: n.seen ? 'default' : 'pointer',
						background: n.seen ? undefined : 'var(--neon-soft)',
						borderColor: n.seen ? undefined : 'var(--neon-border)',
						opacity: n.seen ? 0.72 : 1,
					}}
				>
					<div className="flex gap-3">
						<div
							className="grid h-9 w-9 shrink-0 place-items-center rounded-full"
							style={{
								background: n.seen ? 'var(--surface-3)' : 'var(--neon-soft-3)',
							}}
						>
							<Icon
								name="bell"
								size={16}
								color={n.seen ? 'var(--ink-2)' : 'var(--neon)'}
							/>
						</div>
						<div className="min-w-0 flex-1">
							<div className="flex items-start justify-between gap-2">
								<div
									className="text-[13.5px] font-semibold leading-tight tracking-tight"
									style={{ color: n.seen ? 'var(--ink-2)' : 'var(--ink)' }}
								>
									{n.title}
								</div>
								{!n.seen && (
									<span
										className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full"
										style={{
											background: 'var(--neon)',
											boxShadow: '0 0 6px var(--neon-glow)',
										}}
									/>
								)}
							</div>
							<div
								className="mt-1 text-[12.5px] leading-snug"
								style={{ color: 'var(--ink-2)' }}
							>
								{n.body}
							</div>
							<div className="mono mt-2 text-[10px] text-muted">
								{formatRelativeTime(n.created_at)}
							</div>
						</div>
					</div>
				</Glass>
			))}
		</div>
	);
}
