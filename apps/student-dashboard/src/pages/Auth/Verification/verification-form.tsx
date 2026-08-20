import {
	handleApiError,
	useAuthControllerForgotPassword,
	useAuthControllerVerifyResetCode,
} from '@esm-front/shared';
import {
	Button,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	InputOTP,
	InputOTPGroup,
	InputOTPSlot,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { REGEXP_ONLY_DIGITS_AND_CHARS } from 'input-otp';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { routePaths } from '../../../routes/route-paths';
import { usePasswordResetStore } from '../../../store/password-reset-store';
import {
	verificationFormSchema,
	type VerificationFormSchemaType,
} from '../schema';

const VerificationForm = () => {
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

	useEffect(() => {
		if (!phone) {
			navigate(routePaths.authForgotPassword, { replace: true });
		}
	}, [phone, navigate]);

	useEffect(() => {
		if (!cooldownUntil || cooldownUntil <= now) return;
		const interval = setInterval(() => setNow(Date.now()), 1000);
		return () => clearInterval(interval);
	}, [cooldownUntil, now]);

	const remainingSeconds =
		cooldownUntil && cooldownUntil > now
			? Math.ceil((cooldownUntil - now) / 1000)
			: 0;

	const form = useForm<VerificationFormSchemaType>({
		resolver: zodResolver(verificationFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			otp: '',
		},
	});

	const fields = useWatch({
		control: form.control,
	});

	function onSubmit(data: VerificationFormSchemaType) {
		if (!phone) return;
		verifyCode(
			{ data: { phone, code: data.otp, user_type: 'STUDENT' } },
			{
				onSuccess: (res) => {
					setResetToken(res.reset_token, res.expires_in);
					navigate(routePaths.authResetPassword);
				},
				onError: (error) => {
					form.setValue('otp', '');
					handleApiError(error);
				},
			},
		);
	}

	function handleResend() {
		if (!phone || remainingSeconds > 0) return;
		resendCode(
			{ data: { phone, user_type: 'STUDENT' } },
			{
				onSuccess: (res) => {
					setCooldown(60);
					toast.success(
						res.channel === 'telegram'
							? t('Tasdiqlash kodi Telegram orqali yuborildi')
							: t('Tasdiqlash kodi SMS orqali yuborildi'),
					);
				},
				onError: (error) => handleApiError(error),
			},
		);
	}

	return (
		<Form {...form}>
			<form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
				{phone && (
					<p className="text-sm text-muted-foreground text-center">
						{channel === 'telegram'
							? t('Telegram orqali yuborilgan 6 ta belgidan iborat kodni kiriting')
							: t('SMS orqali yuborilgan 6 ta belgidan iborat kodni kiriting')}
						<br />
						<span className="font-medium text-foreground">{phone}</span>
					</p>
				)}

				<FormField
					control={form.control}
					name="otp"
					render={({ field }) => (
						<FormItem className="flex flex-col items-center">
							<FormLabel className="sr-only">{t('One-Time Password')}</FormLabel>
							<FormControl>
								<InputOTP
									{...field}
									maxLength={6}
									pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
								>
									<InputOTPGroup>
										<InputOTPSlot index={0} />
										<InputOTPSlot index={1} />
									</InputOTPGroup>
									<InputOTPGroup>
										<InputOTPSlot index={2} />
										<InputOTPSlot index={3} />
									</InputOTPGroup>
									<InputOTPGroup>
										<InputOTPSlot index={4} />
										<InputOTPSlot index={5} />
									</InputOTPGroup>
								</InputOTP>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<Button
					className="mt-2"
					size="lg"
					loading={isPending}
					disabled={!form.formState.isValid || !fields.otp || fields.otp.length < 6}
					type="submit"
				>
					{t('Verify')}
				</Button>

				<button
					type="button"
					className="text-sm text-primary hover:underline disabled:opacity-50 disabled:no-underline"
					onClick={handleResend}
					disabled={remainingSeconds > 0 || isResending}
				>
					{remainingSeconds > 0
						? t('{{seconds}} soniyadan keyin qayta yuborish', {
								seconds: remainingSeconds,
							})
						: t('Kodni qayta yuborish')}
				</button>
			</form>
		</Form>
	);
};

export default VerificationForm;
