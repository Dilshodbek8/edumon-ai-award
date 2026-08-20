import {
	handleApiError,
	useAuthControllerResetPassword,
} from '@esm-front/shared';
import { Button, Form, FormPasswordField, Logo } from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { type FC, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { routePaths } from '../../../routes/route-paths';
import { usePasswordResetStore } from '../../../store/password-reset-store';
import { resetPasswordSchema, type ResetPasswordSchemaType } from '../schema';
import { createResetPasswordPayload } from '../utils/createPayload';

const ResetPasswordForm: FC = () => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const resetToken = usePasswordResetStore((s) => s.resetToken);
	const isTokenValid = usePasswordResetStore((s) => s.isTokenValid);
	const clear = usePasswordResetStore((s) => s.clear);
	const { mutate: resetPassword, isPending } = useAuthControllerResetPassword();

	useEffect(() => {
		if (!isTokenValid()) {
			toast.error(t('Tasdiqlash sessiyasi tugagan, qaytadan boshlang'));
			clear();
			navigate(routePaths.authForgotPassword, { replace: true });
		}
	}, [isTokenValid, clear, navigate, t]);

	const form = useForm<ResetPasswordSchemaType>({
		resolver: zodResolver(resetPasswordSchema(t)),
		mode: 'onChange',
		defaultValues: {
			password: '',
			confirm_password: '',
		},
	});

	const onSubmit = (data: ResetPasswordSchemaType) => {
		if (!resetToken) return;
		const payload = createResetPasswordPayload(data);
		resetPassword(
			{ data: { reset_token: resetToken, new_password: payload.password } },
			{
				onSuccess: () => {
					toast.success(t('Parol muvaffaqiyatli yangilandi'));
					clear();
					navigate(routePaths.authSignIn, { replace: true });
				},
				onError: (error) => handleApiError(error),
			},
		);
	};

	const {
		formState: { isValid },
	} = form;

	return (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(onSubmit)}
				className="flex min-h-[calc(100vh-13rem)] justify-between flex-col p-8"
			>
				<Logo logoIcon="/images/logo-icon.png" />

				<div className="mx-auto w-full max-w-md space-y-6">
					<h2 className="text-2xl font-bold">{t("Parolni o'zgartirish")}</h2>
					<div className="space-y-4">
						<FormPasswordField
							name="password"
							label={t('Parol')}
							isRequired={true}
							placeholder={t('Parolni kiriting')}
						/>

						<FormPasswordField
							name="confirm_password"
							label={t('Parolni qayta kiriting')}
							isRequired={true}
							placeholder={t('Parolni qayta kiriting')}
						/>

						<Button
							size="lg"
							className="w-full font-medium"
							disabled={!isValid}
							loading={isPending}
							type="submit"
						>
							{t("Parolni o'zgartirish")}
						</Button>
					</div>
				</div>
			</form>
		</Form>
	);
};

export default ResetPasswordForm;
