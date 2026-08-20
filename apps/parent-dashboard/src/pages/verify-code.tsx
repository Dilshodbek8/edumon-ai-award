import {
	useAuthControllerForgotPassword,
	useAuthControllerVerifyResetCode,
} from '@esm-front/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Icon } from '../components/ui/icon';
import { Eyebrow, Glass } from '../components/ui/primitives';
import { usePasswordResetStore } from '../store/password-reset-store';

const schema = z.object({
	code: z.string().regex(/^\d{6}$/u, 'code_invalid'),
});

type FormValues = z.infer<typeof schema>;

export default function VerifyCodePage() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const phone = usePasswordResetStore((s) => s.phone);
	const channel = usePasswordResetStore((s) => s.channel);
	const cooldownUntil = usePasswordResetStore((s) => s.cooldownUntil);
	const setResetToken = usePasswordResetStore((s) => s.setResetToken);
	const setCooldown = usePasswordResetStore((s) => s.setCooldown);

	const { mutate: verifyCode, isPending } = useAuthControllerVerifyResetCode();
	const { mutate: resendCode, isPending: isResending } =
		useAuthControllerForgotPassword();

	const [now, setNow] = useState(() => Date.now());

	// No phone in the store = user landed here directly. Bounce them to the
	// start of the flow so we don't show a code input with nowhere to send it.
	useEffect(() => {
		if (!phone) {
			navigate('/forgot-password', { replace: true });
		}
	}, [phone, navigate]);

	useEffect(() => {
		if (!cooldownUntil || cooldownUntil <= now) return;
		const t = setInterval(() => setNow(Date.now()), 1000);
		return () => clearInterval(t);
	}, [cooldownUntil, now]);

	const remainingSeconds =
		cooldownUntil && cooldownUntil > now
			? Math.ceil((cooldownUntil - now) / 1000)
			: 0;

	const {
		register,
		handleSubmit,
		setError,
		setValue,
		formState: { errors, isSubmitting },
	} = useForm<FormValues>({
		resolver: zodResolver(schema),
		mode: 'onChange',
		defaultValues: { code: '' },
	});

	const onSubmit = (values: FormValues) => {
		if (!phone) return;
		verifyCode(
			{ data: { phone, code: values.code, user_type: 'PARENT' } },
			{
				onSuccess: (res) => {
					setResetToken(res.reset_token, res.expires_in);
					navigate('/reset-password');
				},
				onError: (err: unknown) => {
					setValue('code', '');
					let messageKey = 'auth.otp_verification_failed';
					const body =
						(err as { response?: { data?: { message?: unknown } } })?.response
							?.data ?? (err as { data?: { message?: unknown } })?.data;
					if (typeof body?.message === 'string') messageKey = body.message;
					setError('code', { type: 'manual', message: messageKey });
				},
			},
		);
	};

	const handleResend = () => {
		if (!phone || remainingSeconds > 0) return;
		resendCode(
			{ data: { phone, user_type: 'PARENT' } },
			{
				onSuccess: () => {
					setCooldown(60);
				},
				onError: (err: unknown) => {
					let messageKey = 'auth.forgot_password_failed';
					const body =
						(err as { response?: { data?: { message?: unknown } } })?.response
							?.data ?? (err as { data?: { message?: unknown } })?.data;
					if (typeof body?.message === 'string') messageKey = body.message;
					setError('code', { type: 'manual', message: messageKey });
				},
			},
		);
	};

	const pending = isSubmitting || isPending;
	const errorMessage = errors.code?.message;

	if (!phone) return null;

	return (
		<div
			className="grid min-h-screen place-items-center px-4 sm:px-5"
			style={{
				paddingTop: 'max(var(--safe-top), 1.5rem)',
				paddingBottom: 'max(var(--safe-bottom), 1.5rem)',
			}}
		>
			<div className="w-full max-w-[420px]">
				<div className="mb-8 flex flex-col items-center gap-3">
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
					<div className="text-center">
						<div className="text-[26px] font-light tracking-tight text-ink">
							{t('Edumon')}
						</div>
						<div className="mono mt-1 text-[10px] tracking-[0.06em] text-muted">
							YUNUSOBOD · CHILONZOR
						</div>
					</div>
				</div>

				<Glass padding={28}>
					<form onSubmit={handleSubmit(onSubmit)} noValidate>
						<Eyebrow>{t('Tasdiqlash')}</Eyebrow>
						<div className="mt-1 text-[20px] font-light tracking-tight text-ink">
							{channel === 'telegram'
								? t('Telegram orqali yuborilgan kod')
								: t('SMS orqali yuborilgan kod')}
						</div>
						<p className="mt-2 text-[13px] text-ink-2">
							{t('6 ta belgidan iborat kodni kiriting')}{' '}
							<span className="mono text-ink">{phone}</span>
						</p>

						<label className="mt-6 block">
							<div className="mono mb-1.5 text-[10px] tracking-[0.06em] text-muted uppercase">
								{t('Tasdiqlash kodi')}
							</div>
							<div
								className="flex items-center gap-2 rounded-xl border border-hairline px-3 py-2.5"
								style={{ background: 'var(--surface-3)' }}
							>
								<input
									type="text"
									inputMode="numeric"
									autoFocus
									maxLength={6}
									placeholder="123456"
									autoComplete="one-time-code"
									className="mono w-full border-none bg-transparent text-center text-[18px] tracking-[0.4em] text-ink outline-none placeholder:text-muted"
									{...register('code', {
										setValueAs: (v: string) => v.replace(/\D/g, '').slice(0, 6),
									})}
								/>
							</div>
						</label>

						{errorMessage ? (
							<div
								role="alert"
								className="mono mt-3 rounded-lg border px-3 py-2 text-[12px]"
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
							disabled={pending}
							className="btn-primary mt-6 w-full"
							style={{ opacity: pending ? 0.6 : 1 }}
						>
							{pending ? t('Tekshirilmoqda...') : t('Tasdiqlash')}
							<Icon name="arrow-r" size={14} strokeWidth={2.2} />
						</button>

						<div className="mt-5 text-center">
							<button
								type="button"
								onClick={handleResend}
								disabled={remainingSeconds > 0 || isResending}
								className="mono text-[11px] text-muted hover:text-ink disabled:cursor-not-allowed disabled:hover:text-muted"
							>
								{remainingSeconds > 0
									? t('{{seconds}} soniyadan keyin qayta yuborish', {
											seconds: remainingSeconds,
										})
									: t('Kodni qayta yuborish')}
							</button>
						</div>
					</form>
				</Glass>
			</div>
		</div>
	);
}
