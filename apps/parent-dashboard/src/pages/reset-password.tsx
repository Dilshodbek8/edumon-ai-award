import { useAuthControllerResetPassword } from '@esm-front/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Icon } from '../components/ui/icon';
import { Eyebrow, Glass } from '../components/ui/primitives';
import { usePasswordResetStore } from '../store/password-reset-store';

const schema = z
	.object({
		password: z.string().min(4, 'password_too_short'),
		confirm_password: z.string().min(4, 'password_too_short'),
	})
	.superRefine((data, ctx) => {
		if (data.password !== data.confirm_password) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: 'password_mismatch',
				path: ['confirm_password'],
			});
		}
	});

type FormValues = z.infer<typeof schema>;

export default function ResetPasswordPage() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const resetToken = usePasswordResetStore((s) => s.resetToken);
	const isTokenValid = usePasswordResetStore((s) => s.isTokenValid);
	const clear = usePasswordResetStore((s) => s.clear);
	const { mutate, isPending } = useAuthControllerResetPassword();

	// Token absent or already expired = the user can't progress here. Send
	// them back to the start of the flow so we don't display a form that can
	// never submit.
	useEffect(() => {
		if (!isTokenValid()) {
			clear();
			navigate('/forgot-password', { replace: true });
		}
	}, [isTokenValid, clear, navigate]);

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors, isSubmitting },
	} = useForm<FormValues>({
		resolver: zodResolver(schema),
		mode: 'onChange',
		defaultValues: { password: '', confirm_password: '' },
	});

	const onSubmit = (values: FormValues) => {
		if (!resetToken) return;
		mutate(
			{
				data: {
					reset_token: resetToken,
					new_password: values.password,
				},
			},
			{
				onSuccess: () => {
					clear();
					navigate('/login', { replace: true });
				},
				onError: (err: unknown) => {
					let messageKey = 'auth.password_update_failed';
					const body =
						(err as { response?: { data?: { message?: unknown } } })?.response
							?.data ?? (err as { data?: { message?: unknown } })?.data;
					if (typeof body?.message === 'string') messageKey = body.message;
					setError('password', { type: 'manual', message: messageKey });
				},
			},
		);
	};

	const pending = isSubmitting || isPending;
	const errorMessage =
		errors.password?.message ?? errors.confirm_password?.message;

	if (!resetToken) return null;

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
						<Eyebrow>{t('Parolni tiklash')}</Eyebrow>
						<div className="mt-1 text-[20px] font-light tracking-tight text-ink">
							{t("Yangi parolni o'rnatish")}
						</div>
						<p className="mt-2 text-[13px] text-ink-2">
							{t('Yangi parolingizni ikki marta kiriting')}
						</p>

						<label className="mt-6 block">
							<div className="mono mb-1.5 text-[10px] tracking-[0.06em] text-muted uppercase">
								{t('Yangi parol')}
							</div>
							<div
								className="flex items-center gap-2 rounded-xl border border-hairline px-3 py-2.5"
								style={{ background: 'var(--surface-3)' }}
							>
								<input
									type="password"
									autoComplete="new-password"
									autoFocus
									placeholder={t('Parolni kiriting')}
									className="mono w-full border-none bg-transparent text-[15px] text-ink outline-none placeholder:text-muted"
									{...register('password')}
								/>
							</div>
						</label>

						<label className="mt-4 block">
							<div className="mono mb-1.5 text-[10px] tracking-[0.06em] text-muted uppercase">
								{t('Parolni qayta kiriting')}
							</div>
							<div
								className="flex items-center gap-2 rounded-xl border border-hairline px-3 py-2.5"
								style={{ background: 'var(--surface-3)' }}
							>
								<input
									type="password"
									autoComplete="new-password"
									placeholder={t('Parolni qayta kiriting')}
									className="mono w-full border-none bg-transparent text-[15px] text-ink outline-none placeholder:text-muted"
									{...register('confirm_password')}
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
							{pending ? t('Saqlanmoqda...') : t("Parolni o'zgartirish")}
							<Icon name="arrow-r" size={14} strokeWidth={2.2} />
						</button>
					</form>
				</Glass>
			</div>
		</div>
	);
}
