import {
	handleApiError,
	useAuthControllerForgotPassword,
} from '@esm-front/shared';
import {
	Button,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Logo,
	PhoneInput,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { routePaths } from '../../../routes/route-paths';
import { usePasswordResetStore } from '../../../store/password-reset-store';
import { type ForgotFormSchemaType, forgotFormSchema } from '../schema';
import { createForgotPayload } from '../utils/createPayload';

export default function ForgotPasswordForm() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const setPhone = usePasswordResetStore((s) => s.setPhone);
	const { mutate: requestCode, isPending } = useAuthControllerForgotPassword();

	const form = useForm<ForgotFormSchemaType>({
		resolver: zodResolver(forgotFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			phone_number: '',
		},
	});

	const onSubmit = (data: ForgotFormSchemaType) => {
		const { phone_number } = createForgotPayload(data);
		requestCode(
			{ data: { phone: phone_number, user_type: 'STUDENT' } },
			{
				onSuccess: (res) => {
					setPhone(phone_number, res.channel);
					toast.success(
						res.channel === 'telegram'
							? t('Tasdiqlash kodi Telegram orqali yuborildi')
							: t('Tasdiqlash kodi SMS orqali yuborildi'),
					);
					navigate(routePaths.authVerification);
				},
				onError: (error) => handleApiError(error),
			},
		);
	};

	const {
		formState: { isValid, errors },
	} = form;

	return (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(onSubmit)}
				className="flex flex-col justify-around p-8 min-h-[calc(100vh-10rem)]"
			>
				<Logo logoIcon="/images/logo-icon.png" />

				<div className="mx-auto w-full max-w-md space-y-6">
					<h1 className="text-2xl font-bold">{t('Parolni unutdingizmi')}</h1>
					<p className="text-muted-foreground">
						{t(
							'Telefon raqamingizni kiriting biz sizning telefon raqamingizga tasdiqlash kodini yuboramiz',
						)}
					</p>
					<div className="space-y-4 flex flex-col gap-2">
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

						<Link
							className="hover:underline text-opacity-75 text-primary text-sm"
							to={routePaths.authSignIn}
						>
							{t('Allaqachon hisob mavjud')}
						</Link>

						<Button
							size="lg"
							className="w-full font-medium"
							disabled={!isValid}
							loading={isPending}
							type="submit"
						>
							{t('Davom etish')}
						</Button>
					</div>
				</div>
			</form>
		</Form>
	);
}
