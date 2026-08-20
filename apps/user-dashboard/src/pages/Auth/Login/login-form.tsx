import {
	addRefreshToken,
	addTokenToAxios,
	apiClientInstance,
	handleApiError,
	useAuthControllerLoginUser,
} from '@esm-front/shared';
import {
	Button,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FormPasswordField,
	Logo,
	PhoneInput,
} from '@esm-front/shared-ui';

import { UserInfoEnum } from '@esm-front/shared/enum';
import {
	customFetcherEsm,
	expand,
	getInitData,
	isInsideTelegram,
	markReady,
	syncSafeAreaToCSS,
} from '@esm-front/shared/utils';
import { BASE_URL } from '@esm-front/shared/variables';
import { zodResolver } from '@hookform/resolvers/zod';
import { type FC, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import useUserStore from '../../../store/useUserDataStore';
import { type LoginFormSchemaType, loginFormSchema } from '../schema';
import { createPayload } from '../utils/createPayload';

const LoginForm: FC = () => {
	const { saveUserData } = useUserStore();
	const { mutate: postMutation, isPending } = useAuthControllerLoginUser();
	const { t } = useTranslation();
	const navigate = useNavigate();

	// Telegram Mini App auto-login. Tries once on mount; if the page is
	// open inside Telegram AND the worker already bound their account, we
	// skip the form entirely. On any failure (no initData, worker not
	// bound) we fall through to the normal form.
	const [miniAppTried, setMiniAppTried] = useState(false);
	const [miniAppPending, setMiniAppPending] = useState(false);

	useEffect(() => {
		// Tell Telegram we're rendered + take the full canvas. The login
		// screen sits outside MainLayout, so the safe-area sync is mounted
		// here too — otherwise notch insets are 0 on this screen.
		markReady();
		expand();
		return syncSafeAreaToCSS();
	}, []);

	useEffect(() => {
		if (miniAppTried) return;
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
					data: { initData, user_type: UserInfoEnum.USER },
				})) as { access_token?: string; refresh_token?: string };
				if (!tokens?.access_token || !tokens?.refresh_token) return;

				const rs = await apiClientInstance.get('/api/auth/info', {
					params: { user_type: UserInfoEnum.USER },
					headers: { Authorization: `Bearer ${tokens.access_token}` },
				});
				saveUserData(rs?.data);
				addTokenToAxios(tokens.access_token);
				addRefreshToken(tokens.refresh_token);
				navigate('/');
			} catch {
				// Silent fall-through to phone login. Bound workers see no
				// flash; unbound workers see the form, which is correct.
			} finally {
				setMiniAppTried(true);
				setMiniAppPending(false);
			}
		})();
	}, [miniAppTried, navigate, saveUserData]);

	const form = useForm<LoginFormSchemaType>({
		resolver: zodResolver(loginFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			phone_number: '',
			password: '',
			remember: false,
		},
	});

	const onSubmit = (data: LoginFormSchemaType) => {
		const payload = createPayload(data);

		postMutation(
			{ data: payload },
			{
				onSuccess: async (res: unknown) => {
					const response = res as {
						access_token: string;
						refresh_token: string;
					};

					if (response?.access_token) {
						try {
							const rs = await apiClientInstance.get('/api/auth/info', {
								params: {
									user_type: UserInfoEnum.USER,
								},
								headers: {
									Authorization: `Bearer ${response?.access_token}`,
								},
							});

							saveUserData(rs?.data);
							addTokenToAxios(response?.access_token);
							addRefreshToken(response?.refresh_token);
							// Inside Telegram, silently bind this Telegram account to the
							// worker who just proved ownership with their password.
							// Best-effort — a failure must never block a valid login.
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
										// Non-fatal.
									}
								}
							}
							navigate('/');
						} catch (err) {
							handleApiError(err);
						}
					}
				},
				onError: (error) => handleApiError(error),
			},
		);
	};

	const {
		formState: { isValid, errors },
	} = form;

	// While the Mini App probe is in flight, show a minimal splash rather
	// than a 200ms flash of the login form before the redirect.
	if (miniAppPending) {
		return (
			<div className="grid min-h-screen place-items-center">
				<Logo />
			</div>
		);
	}

	return (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(onSubmit)}
				className="flex min-h-screen justify-between flex-col p-8"
			>
				<Logo logoIcon="/images/logo-icon.png" />

				<div className="mx-auto w-full max-w-md space-y-6">
					<div className="space-y-4">
						<div className="space-y-2">
							<FormField
								control={form.control}
								name="phone_number"
								render={({ field }) => {
									return (
										<FormItem className="flex flex-col items-start space-y-2">
											<FormLabel isRequired htmlFor="phone_number">
												{t('Tel')}
											</FormLabel>
											<FormControl>
												<PhoneInput
													{...field}
													id="phone_number"
													className={errors.phone_number && 'border-destructive'}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									);
								}}
							/>
						</div>

						<FormPasswordField
							name="password"
							label={t('Parol')}
							isRequired={true}
							placeholder={t('Parolni kiriting')}
						/>

						<div className="flex justify-end -mt-2">
							<Link
								to="/forgot-password"
								className="text-sm text-primary hover:underline"
							>
								{t('Parolni unutdingizmi')}
							</Link>
						</div>

						<Button
							size="lg"
							className="w-full font-medium"
							disabled={!isValid}
							loading={isPending}
							type="submit"
						>
							{t('Kirish')}
						</Button>

						<p className="text-base text-muted-foreground">
							{t('Davom etish orqali siz ushbu shartlarga rozilik bildirasiz')}
							<Link
								to={`${BASE_URL}/legal/terms`}
								className="ml-1 text-primary hover:underline"
							>
								{t('Xizmatlardan foydalanish')}
							</Link>{' '}
							&
							<Link
								to={`${BASE_URL}/legal/privacy`}
								className="ml-1 text-primary hover:underline"
							>
								{t('Maxfiylik siyosati')}
							</Link>
						</p>
					</div>
				</div>

				<div className="text-center text-muted-foreground text-sm">
					Edumon {new Date().getFullYear()}
				</div>
			</form>
		</Form>
	);
};

export default LoginForm;
