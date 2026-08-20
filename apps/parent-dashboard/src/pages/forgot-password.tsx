import { useAuthControllerForgotPassword } from '@esm-front/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Icon } from '../components/ui/icon';
import { Eyebrow, Glass } from '../components/ui/primitives';
import { usePasswordResetStore } from '../store/password-reset-store';

const schema = z.object({
	phone_local: z.string().regex(/^\d{9}$/u, 'phone_invalid'),
});

type FormValues = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const setPhone = usePasswordResetStore((s) => s.setPhone);
	const { mutate, isPending } = useAuthControllerForgotPassword();

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors, isSubmitting },
	} = useForm<FormValues>({
		resolver: zodResolver(schema),
		mode: 'onChange',
		defaultValues: { phone_local: '' },
	});

	const onSubmit = (values: FormValues) => {
		const phone = `+998${values.phone_local}`;
		mutate(
			{ data: { phone, user_type: 'PARENT' } },
			{
				onSuccess: (res) => {
					setPhone(phone, res.channel);
					navigate('/verify');
				},
				onError: (err: unknown) => {
					let messageKey = 'auth.forgot_password_failed';
					const body =
						(err as { response?: { data?: { message?: unknown } } })?.response
							?.data ?? (err as { data?: { message?: unknown } })?.data;
					if (typeof body?.message === 'string') messageKey = body.message;
					setError('phone_local', { type: 'manual', message: messageKey });
				},
			},
		);
	};

	const pending = isSubmitting || isPending;
	const errorMessage = errors.phone_local?.message;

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
							{t('Parolni unutdingizmi')}
						</div>
						<p className="mt-2 text-[13px] text-ink-2">
							{t(
								'Telefon raqamingizni kiriting biz sizning telefon raqamingizga tasdiqlash kodini yuboramiz',
							)}
						</p>

						<label className="mt-6 block">
							<div className="mono mb-1.5 text-[10px] tracking-[0.06em] text-muted uppercase">
								{t('Telefon raqami')}
							</div>
							<div
								className="flex items-center gap-2 rounded-xl border border-hairline px-3 py-2.5"
								style={{ background: 'var(--surface-3)' }}
							>
								<span className="mono text-[14px] text-ink-2">+998</span>
								<input
									type="tel"
									inputMode="numeric"
									autoFocus
									maxLength={9}
									placeholder="90 123 45 67"
									autoComplete="username"
									className="mono w-full border-none bg-transparent text-[15px] text-ink outline-none placeholder:text-muted"
									{...register('phone_local', {
										setValueAs: (v: string) => v.replace(/\D/g, '').slice(0, 9),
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
							{pending ? t('Yuborilmoqda...') : t('Davom etish')}
							<Icon name="arrow-r" size={14} strokeWidth={2.2} />
						</button>

						<div className="mt-5 text-center">
							<Link to="/login" className="mono text-[11px] text-muted hover:text-ink">
								{t('Allaqachon hisob mavjud')}
							</Link>
						</div>
					</form>
				</Glass>
			</div>
		</div>
	);
}
