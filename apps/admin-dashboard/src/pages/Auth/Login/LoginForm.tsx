import {
	addRefreshToken,
	addTokenToAxios,
	apiClientInstance,
	handleApiError,
	useAuthControllerLoginAdmin,
} from '@esm-front/shared';
import {
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FormPasswordField,
	PhoneInput,
	cn,
} from '@esm-front/shared-ui';
import { UserInfoEnum } from '@esm-front/shared/enum';
import { zodResolver } from '@hookform/resolvers/zod';
import type React from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import useUserStore from '../../../store/useUserDataStore';
import { type AdminAuthSchemaType, loginFormSchema } from '../schema';
import { createPayload } from '../utils/createPayload';

export function LoginForm({
	className,
	...props
}: React.ComponentPropsWithoutRef<'div'>) {
	const { t } = useTranslation();

	const navigate = useNavigate();
	const { saveUserData } = useUserStore();
	const { mutate, isPending } = useAuthControllerLoginAdmin();

	const form = useForm<AdminAuthSchemaType>({
		resolver: zodResolver(loginFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			phone_number: '',
			password: '',
		},
	});

	const { handleSubmit } = form;

	const onSubmit = (data: AdminAuthSchemaType) => {
		const payload = createPayload(data);
		mutate(
			{
				data: payload,
			},
			{
				onSuccess: (res: unknown) => {
					const response = res as {
						access_token: string;
						refresh_token: string;
					};
					if (response?.access_token) {
						apiClientInstance
							.get('/api/auth/info', {
								params: {
									user_type: UserInfoEnum.ADMINISTRATION,
								},
								headers: {
									Authorization: `Bearer ${response?.access_token}`,
								},
							})
							.then((rs) => {
								saveUserData(rs?.data);
								addTokenToAxios(response?.access_token);
								addRefreshToken(response?.refresh_token);
								navigate('/organizations');
							})
							.catch((err) => handleApiError(err));
					}
				},
				onError: (error) => handleApiError(error),
			},
		);
	};
	return (
		<div className={cn('flex flex-col gap-6', className)} {...props}>
			<Card>
				<CardHeader>
					<CardTitle className="text-2xl">{t('Kirish')}</CardTitle>
					<CardDescription>{t('Xush kelibsiz')}</CardDescription>
				</CardHeader>
				<CardContent>
					<Form {...form}>
						<form onSubmit={handleSubmit(onSubmit)}>
							<div className="flex flex-col gap-6">
								<div className="grid gap-4">
									<FormField
										control={form.control}
										name="phone_number"
										render={({ field }) => {
											return (
												<FormItem className="flex flex-col items-start space-y-2">
													<FormLabel htmlFor="phone_number" isRequired>
														{t('Tel')}
													</FormLabel>
													<FormControl>
														<PhoneInput {...field} id="phone_number" />
													</FormControl>
													<FormMessage />
												</FormItem>
											);
										}}
									/>

									<FormPasswordField
										isRequired
										name="password"
										label={t('Parol')}
										placeholder={t('Parolni kiriting')}
									/>
								</div>

								<Button loading={isPending} type="submit" className="w-full">
									{t('Kirish')}
								</Button>
							</div>
						</form>
					</Form>
				</CardContent>
			</Card>
		</div>
	);
}
