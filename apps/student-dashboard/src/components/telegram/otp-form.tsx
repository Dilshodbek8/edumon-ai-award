import {
	handleApiError,
	useAuthControllerVerifyTelegramVerificationData,
} from '@esm-front/shared';
import {
	Button,
	DialogHeader,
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
import { isAxiosError } from 'axios';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { z } from 'zod';
import { useStudentStore } from '../../store/student-store';

export default function OtpForm({
	setIsOtpFormOpen,
	phoneNumber,
}: {
	setIsOtpFormOpen: (isOtpFormOpen: boolean) => void;
	phoneNumber: string | null;
}) {
	const { t } = useTranslation();
	const { studentData, setIsTelegramConnectionRequired } = useStudentStore();

	const { mutate: verifyTelegramVerificationData } =
		useAuthControllerVerifyTelegramVerificationData();
	const otpSchema = z.object({
		otp: z
			.string({ required_error: t('Majburiy maydon') })
			.min(5, t('Kamida 5 ta raqam kiriting'))
			.max(5, t("Uzog'i 5 ta raqam kiriting")),
	});

	type OtpSchemaType = z.infer<typeof otpSchema>;

	const form = useForm<OtpSchemaType>({
		resolver: zodResolver(otpSchema),
		mode: 'onChange',
	});

	const {
		formState: { isValid },
	} = form;
	const [verificationStatus, setVerificationStatus] = useState<
		'idle' | 'success' | 'error'
	>('idle');
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const onSubmit = (data: OtpSchemaType) => {
		verifyTelegramVerificationData(
			{
				data: {
					studentId: studentData?.student_id!,
					code: data.otp,
					phoneNumber: phoneNumber!,
				},
			},
			{
				onSuccess: () => {
					toast.success(t('Telegram bog‘landi!'));
					setVerificationStatus('success');
					setIsTelegramConnectionRequired(false);
				},
				onError: (err) => {
					handleApiError(err);
					let message = t("Noma'lum xatolik yuz berdi");

					if (isAxiosError(err)) {
						message =
							err.response?.data?.message || err.response?.data?.error || message;
					} else if (err instanceof Error) {
						message = err.message;
					}
					setErrorMessage(message);
					setVerificationStatus('error');
				},
			},
		);
	};

	if (verificationStatus === 'success') {
		return (
			<div className="p-4 text-center flex flex-col gap-4">
				<h2 className="text-green-600 text-lg">
					{t('Telegram muvaffaqiyatli bog‘landi!')}
				</h2>
				<p>{t('Endi siz bildirishnomalarni Telegram orqali olasiz.')}</p>
				<Button onClick={() => setIsOtpFormOpen(false)}>{t('Yopish')}</Button>
			</div>
		);
	}

	if (verificationStatus === 'error') {
		return (
			<div className="p-4 text-center flex flex-col gap-4">
				<h2 className="text-red-600 text-lg">{t('Xatolik yuz berdi')}</h2>
				<p>{errorMessage}</p>
				<Button onClick={() => setVerificationStatus('idle')}>
					{t('Qayta urinib ko‘rish')}
				</Button>
			</div>
		);
	}

	return (
		<>
			<DialogHeader className="px-2 items-center">
				<picture>
					<source type="image/webp" srcSet="/images/telegram.webp" />
					<img className="w-10 block" src="/images/telegram.png" alt="telegram" />
				</picture>
			</DialogHeader>
			<Form {...form}>
				<h1 className="text-center py-2 font-normal text-xl">
					{t('Tasdiqlash kodini kiriting')}
				</h1>
				<p className="text-center text-sm text-gray-500">
					{t(
						'Telegram orqali yuborilgan 5 xonali kodni kiriting. Kodni olish uchun Telegram ilovasi orqali yuborilgan “Tasdiq kodini olish” tugmasini bosing.',
					)}
				</p>
				<form
					onSubmit={form.handleSubmit(onSubmit)}
					className="flex flex-col gap-2 p-4"
				>
					<FormField
						control={form.control}
						name="otp"
						render={({ field }) => (
							<FormItem className="flex flex-col items-center space-y-2 w-full">
								<FormLabel isRequired htmlFor="otp">
									{t('Tasdiqlash kodi')}
								</FormLabel>
								<FormControl>
									<InputOTP maxLength={5} {...field}>
										<InputOTPGroup>
											<InputOTPSlot index={0} />
											<InputOTPSlot index={1} />
											<InputOTPSlot index={2} />
											<InputOTPSlot index={3} />
											<InputOTPSlot index={4} />
										</InputOTPGroup>
									</InputOTP>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<p
						className="text-blue-500 text-sm self-end cursor-pointer"
						onClick={() => setIsOtpFormOpen(false)}
					>
						{t('Nomerni almashtirish')}
					</p>
					<Button
						type="submit"
						size="lg"
						disabled={!isValid}
						className="w-full font-medium"
					>
						{t('Kodni tasdiqlash')}
					</Button>
				</form>
			</Form>
		</>
	);
}
