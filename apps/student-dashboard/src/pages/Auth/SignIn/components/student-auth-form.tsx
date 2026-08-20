import {
	addRefreshToken,
	addTokenToAxios,
	apiClientInstance,
	handleApiError,
	useAuthControllerLoginStudent,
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
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { routePaths } from '../../../../routes/route-paths';
import { useStudentStore } from '../../../../store/student-store';
import { studentAuthSchema, type StudentAuthSchemaType } from '../../schema';
import { studentAuthCreatePayload } from '../../utils/createPayload';

export default function StudentAuthForm() {
	const loginQuery = useAuthControllerLoginStudent();
	const { t } = useTranslation();
	const { saveStudentData } = useStudentStore();
	const navigate = useNavigate();

	// Telegram Mini App auto-login. Tries once on mount; if the page is
	// open inside Telegram AND the student already bound their account,
	// we skip the form entirely. On any failure (no initData, student not
	// bound) we fall through to the normal form.
	const [miniAppTried, setMiniAppTried] = useState(false);
	const [miniAppPending, setMiniAppPending] = useState(false);

	useEffect(() => {
		// Tell Telegram we're rendered + take the full canvas. The sign-in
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
					data: { initData, user_type: UserInfoEnum.STUDENT },
				})) as { access_token?: string; refresh_token?: string };
				if (!tokens?.access_token || !tokens?.refresh_token) return;

				const rs = await apiClientInstance.get('/api/auth/info', {
					params: { user_type: UserInfoEnum.STUDENT },
					headers: { Authorization: `Bearer ${tokens.access_token}` },
				});
				saveStudentData(rs?.data);
				addTokenToAxios(tokens.access_token);
				addRefreshToken(tokens.refresh_token);
				navigate(routePaths.dashboard);
			} catch {
				// Silent fall-through to phone login. Bound students see no
				// flash; unbound students see the form, which is correct.
			} finally {
				setMiniAppTried(true);
				setMiniAppPending(false);
			}
		})();
	}, [miniAppTried, navigate, saveStudentData]);

	const form = useForm<StudentAuthSchemaType>({
		resolver: zodResolver(studentAuthSchema(t)),
		mode: 'onChange',
		defaultValues: {
			password: '',
			phone_number: '',
			remember_me: false,
		},
	});

	const onSubmit = (data: StudentAuthSchemaType) => {
		const payload = studentAuthCreatePayload(data);

		loginQuery.mutate(
			{
				data: payload,
			},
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
									user_type: UserInfoEnum.STUDENT,
								},
								headers: {
									Authorization: `Bearer ${response?.access_token}`,
								},
							});

							saveStudentData(rs?.data);
							addTokenToAxios(response?.access_token);
							addRefreshToken(response?.refresh_token);
							// Inside Telegram, silently bind this Telegram account to the
							// student who just proved ownership with their password.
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
							navigate(routePaths.dashboard);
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
				className="relative flex min-h-screen flex-col px-4 py-6 sm:p-8"
			>
				<Logo logoIcon="/images/logo-icon.png" />

				<div className="flex flex-1 items-center justify-center">
					<div className="w-full max-w-md space-y-4 sm:space-y-6">
						<div className="space-y-2">
							<h1 className="font-medium text-2xl sm:text-3xl tracking-tight">
								{t('Kirish')}
							</h1>
							<p className="text-sm sm:text-base text-muted-foreground">
								{t("Xush kelibsiz! Iltimos, ma'lumotlaringizni kiriting")}
							</p>
						</div>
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
									to={routePaths.authForgotPassword}
									className="text-sm text-primary hover:underline"
								>
									{t('Parolni unutdingizmi')}
								</Link>
							</div>

							<Button
								size="lg"
								className="w-full font-medium"
								disabled={!isValid}
								loading={loginQuery.isPending}
								type="submit"
							>
								{t('Kirish')}
							</Button>

							<p className="text-xs sm:text-sm text-muted-foreground">
								{t('Davom etish orqali siz ushbu shartlarga rozilik bildirasiz')}
								<Link
									to={`${BASE_URL}/legal/terms`}
									className="ml-1 text-primary hover:underline"
								>
									{t('Xizmatlardan foydalanish')}
								</Link>
								&
								<Link
									to={`${BASE_URL}/legal/privacy`}
									className="ml-1 text-primary hover:underline"
								>
									{t('Maxfiylik siyosati')}
								</Link>
								.
							</p>
						</div>
					</div>
				</div>

				<div className="text-center text-muted-foreground text-xs sm:text-sm pt-4">
					Edumon {new Date().getFullYear()}
				</div>
			</form>
		</Form>
	);
}
