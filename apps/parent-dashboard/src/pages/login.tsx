import {
	addRefreshToken,
	addTokenToAxios,
	authControllerGetUserInfo,
	getAccessToken,
	useAuthControllerLoginParent,
} from '@esm-front/shared';
import { UserInfoEnum } from '@esm-front/shared/enum';
import { customFetcherEsm } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Icon } from '../components/ui/icon';
import { Eyebrow, Glass } from '../components/ui/primitives';
import { useApp, type ParentInfo } from '../store/app-store';
import {
	expand,
	getInitData,
	haptic,
	isInsideTelegram,
	markReady,
	syncSafeAreaToCSS,
} from '@esm-front/shared/utils';

// Local 9-digit (post-+998) phone validator + 4..64 char password.
// We intentionally do NOT enforce a strong password here — the initial password
// for newly-registered parents is their own phone number (see backend spec §4.2).
const loginSchema = z.object({
	phone_local: z.string().regex(/^\d{9}$/u, 'phone_invalid'),
	password: z.string().min(4, 'password_too_short'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { setParentInfo } = useApp();
	const loginMutation = useAuthControllerLoginParent();

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors, isSubmitting, isValid },
	} = useForm<LoginFormValues>({
		resolver: zodResolver(loginSchema),
		mode: 'onChange',
		defaultValues: { phone_local: '', password: '' },
	});

	// Telegram Mini App auto-login. Tries once on mount; if the page is
	// open inside Telegram AND the user already bound their account, we
	// skip the phone form entirely. On any failure (no initData, bot
	// mismatch, parent not bound) we fall through to the normal form.
	const [miniAppTried, setMiniAppTried] = useState(false);
	const [miniAppPending, setMiniAppPending] = useState(false);

	useEffect(() => {
		// Tell Telegram we're rendered + take the full canvas. Safe no-op
		// outside Telegram.
		markReady();
		expand();
		// /login is OUTSIDE MainLayout, so we mount the safe-area
		// sync here too — otherwise iOS/Android notch insets are 0 on
		// the login screen.
		const unsub = syncSafeAreaToCSS();
		return unsub;
	}, []);

	// Already authenticated? Skip the login form.
	useEffect(() => {
		if (getAccessToken()) {
			navigate('/', { replace: true });
		}
	}, [navigate]);

	useEffect(() => {
		if (miniAppTried) return;
		if (getAccessToken()) return; // already logged in via prior session
		if (!isInsideTelegram()) {
			setMiniAppTried(true);
			return;
		}
		const initData = getInitData();
		if (!initData) {
			setMiniAppTried(true);
			return;
		}
		setMiniAppPending(true);
		(async () => {
			try {
				const tokens = (await customFetcherEsm({
					url: '/api/auth/login-telegram-mini-app',
					method: 'POST',
					data: { initData, user_type: UserInfoEnum.PARENT },
				})) as { access_token?: string; refresh_token?: string };
				if (!tokens?.access_token || !tokens?.refresh_token) {
					return;
				}
				addTokenToAxios(tokens.access_token);
				addRefreshToken(tokens.refresh_token);
				const info = (await authControllerGetUserInfo({
					user_type: UserInfoEnum.PARENT,
				})) as ParentInfo;
				setParentInfo(info);
				navigate('/', { replace: true });
			} catch {
				// Silent fall-through to phone-login. Bound parents see no
				// flash; unbound parents see the form, which is correct.
			} finally {
				setMiniAppTried(true);
				setMiniAppPending(false);
			}
		})();
	}, [miniAppTried, navigate, setParentInfo]);

	const onSubmit = (values: LoginFormValues) => {
		// E.164 form — canonical across the system (see HelperUtilService.cleanPhoneNumber).
		const phone_number = `+998${values.phone_local}`;
		loginMutation.mutate(
			{
				data: {
					phone_number,
					password: values.password,
					remember_me: true,
				},
			},
			{
				onSuccess: async (res) => {
					const tokens = res as {
						access_token?: string;
						refresh_token?: string;
					};
					if (!tokens.access_token || !tokens.refresh_token) {
						haptic.notify('error');
						setError('password', { type: 'manual', message: 'login_failed' });
						return;
					}
					addTokenToAxios(tokens.access_token);
					addRefreshToken(tokens.refresh_token);
					try {
						const info = (await authControllerGetUserInfo({
							user_type: UserInfoEnum.PARENT,
						})) as ParentInfo;
						setParentInfo(info);
						// Inside Telegram, silently bind this Telegram account to the
						// parent who just proved ownership with their password. The
						// next launch skips the form entirely. Best-effort: a failure
						// here must never block a successful login, so it's swallowed.
						if (isInsideTelegram()) {
							const bindInitData = getInitData();
							if (bindInitData) {
								try {
									await customFetcherEsm({
										url: '/api/auth/bind-telegram-mini-app',
										method: 'POST',
										data: { initData: bindInitData },
									});
								} catch {
									// Non-fatal — the parent is logged in either way.
								}
							}
						}
						haptic.notify('success');
						navigate('/', { replace: true });
					} catch {
						haptic.notify('error');
						setError('password', { type: 'manual', message: 'login_failed' });
					}
				},
				onError: (err: unknown) => {
					let messageKey = 'auth.parent_login_failed';
					const body =
						(err as { response?: { data?: { message?: unknown } } })?.response
							?.data ?? (err as { data?: { message?: unknown } })?.data;
					if (typeof body?.message === 'string') messageKey = body.message;
					haptic.notify('error');
					setError('password', { type: 'manual', message: messageKey });
				},
			},
		);
	};

	const errorMessage = errors.password?.message ?? errors.phone_local?.message;
	const isPending = isSubmitting || loginMutation.isPending;

	// Wrap onSubmit with haptic feedback when running inside Telegram.
	// Success/failure haptics fire from onSuccess/onError inside loginMutation.
	const onSubmitWithHaptic = (values: LoginFormValues) => {
		haptic.impact('medium');
		onSubmit(values);
	};

	// While the Mini App auto-login probe is in flight, show a tiny
	// "logging in" splash instead of the phone form so the user doesn't
	// see a 200 ms flash of inputs before being redirected.
	if (miniAppPending) {
		return (
			<div
				className="grid min-h-screen place-items-center px-4"
				style={{
					paddingTop: 'var(--safe-top)',
					paddingBottom: 'var(--safe-bottom)',
				}}
			>
				<div className="flex flex-col items-center gap-4">
					<div
						className="grid h-16 w-16 place-items-center overflow-hidden rounded-2xl"
						style={{
							background: '#fff',
							boxShadow: '0 12px 36px var(--neon-glow)',
						}}
					>
						<img
							src="/images/logo-icon.png"
							alt="ESM"
							className="h-full w-full object-contain"
						/>
					</div>
					{/* Subtle 3-dot loader keeps the screen alive while the
					    initData round-trip happens. Pure CSS, no extra deps. */}
					<style>{`
						@keyframes login-dot {
							0%, 80%, 100% { opacity: 0.2; transform: translateY(0); }
							40% { opacity: 1; transform: translateY(-3px); }
						}
						.login-dot {
							display: inline-block;
							width: 5px;
							height: 5px;
							margin: 0 2px;
							border-radius: 50%;
							background: var(--neon);
							animation: login-dot 1.2s ease-in-out infinite;
						}
						.login-dot:nth-child(2) { animation-delay: 0.15s; }
						.login-dot:nth-child(3) { animation-delay: 0.3s; }
					`}</style>
					<div className="flex items-end h-2">
						<span className="login-dot" />
						<span className="login-dot" />
						<span className="login-dot" />
					</div>
					<div className="mono text-[10.5px] tracking-[0.22em] uppercase text-muted">
						{t('Kirilmoqda…')}
					</div>
				</div>
			</div>
		);
	}

	return (
		<div
			className="grid min-h-screen place-items-center px-4 sm:px-5"
			style={{
				paddingTop: 'max(var(--safe-top), 1.5rem)',
				paddingBottom: 'max(var(--safe-bottom), 1.5rem)',
			}}
		>
			<div className="w-full max-w-[420px]">
				{/* Top brand mark — smaller on mobile so the form fits in the
				    initial viewport without scrolling on a 568pt iPhone SE. */}
				<div className="mb-6 flex flex-col items-center gap-2 sm:mb-8 sm:gap-3">
					<div
						className="grid h-14 w-14 place-items-center overflow-hidden rounded-2xl sm:h-16 sm:w-16"
						style={{
							background: '#fff',
							boxShadow: '0 12px 36px var(--neon-glow)',
						}}
					>
						<img
							src="/images/logo-icon.png"
							alt="ESM"
							className="h-full w-full object-contain"
						/>
					</div>
					<div className="text-center">
						<div className="text-[22px] font-light tracking-tight text-ink sm:text-[26px]">
							{t('Edumon')}
						</div>
						<div className="mono mt-0.5 text-[9.5px] tracking-[0.08em] text-muted">
							YUNUSOBOD · CHILONZOR
						</div>
					</div>
				</div>

				<Glass padding={22}>
					<form onSubmit={handleSubmit(onSubmitWithHaptic)} noValidate>
						<Eyebrow>{t('Kirish')}</Eyebrow>
						<div className="mt-1 text-[19px] font-light leading-snug tracking-tight text-ink sm:text-[20px]">
							{t('Qaytganingizdan xursandmiz')}
						</div>
						<p className="mt-1.5 text-[12.5px] leading-snug text-ink-2">
							{t('Telefon raqamingiz va parolingizni kiriting.')}
						</p>

						<label className="mt-5 block">
							<div className="mono mb-1.5 text-[10px] tracking-[0.08em] text-muted uppercase">
								{t('Telefon raqami')}
							</div>
							<div
								className="flex items-center gap-2 rounded-xl border border-hairline px-3.5 min-h-[52px]"
								style={{ background: 'var(--surface-3)' }}
							>
								<span className="mono text-[14px] text-ink-2 tabular-nums">+998</span>
								<input
									type="tel"
									inputMode="numeric"
									autoFocus
									maxLength={9}
									placeholder="90 123 45 67"
									autoComplete="username"
									className="mono w-full border-none bg-transparent text-[16px] text-ink outline-none placeholder:text-muted tabular-nums"
									{...register('phone_local', {
										setValueAs: (v: string) => v.replace(/\D/g, '').slice(0, 9),
									})}
								/>
							</div>
						</label>

						<label className="mt-3 block">
							<div className="mono mb-1.5 text-[10px] tracking-[0.08em] text-muted uppercase">
								{t('Parol')}
							</div>
							<div
								className="flex items-center gap-2 rounded-xl border border-hairline px-3.5 min-h-[52px]"
								style={{ background: 'var(--surface-3)' }}
							>
								<input
									type="password"
									autoComplete="current-password"
									placeholder={t('Parolni kiriting')}
									className="mono w-full border-none bg-transparent text-[16px] text-ink outline-none placeholder:text-muted"
									{...register('password')}
								/>
							</div>
						</label>

						{errorMessage ? (
							<div
								role="alert"
								className="mono mt-3 rounded-lg border px-3 py-2 text-[12px] leading-snug"
								style={{
									borderColor: 'var(--danger-border, #f3a5a5)',
									background: 'var(--danger-soft, rgba(220,38,38,0.08))',
									color: 'var(--danger, #b91c1c)',
								}}
							>
								{t(errorMessage)}
							</div>
						) : null}

						<button
							type="submit"
							disabled={isPending}
							className="btn-primary tap-44 mt-5 w-full"
							style={{
								opacity: isPending ? 0.6 : 1,
								minHeight: 48,
							}}
						>
							{isPending ? t('Kirilmoqda…') : t('Kirish')}
							<Icon name="arrow-r" size={14} strokeWidth={2.2} />
						</button>

						<div className="mt-3 text-center">
							<Link
								to="/forgot-password"
								className="mono inline-block py-2 text-[11px] text-muted hover:text-ink"
							>
								{t('Parolni unutdingizmi')}
							</Link>
						</div>

						<p className="mono mt-3 text-center text-[9.5px] leading-relaxed text-muted">
							{t(
								"Boshlang'ich parolingiz — telefon raqamingiz. Birinchi kirishdan keyin uni o'zgartiring.",
							)}
						</p>
					</form>
				</Glass>
			</div>
		</div>
	);
}
