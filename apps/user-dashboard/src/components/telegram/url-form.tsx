import {
	handleApiError,
	removeAccessToken,
	removeRefreshToken,
	useTelegramControllerGenerateVerificationUrl,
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
	PhoneInput,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import {
	useCallback,
	useEffect,
	type Dispatch,
	type SetStateAction,
} from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../store/useUserDataStore';
import { staffTelegramSchema, type StaffTelegramSchemaType } from './schema';

export default function UrlForm({
	setIsOtpFormOpen,
	setPhoneNumber,
}: {
	setIsOtpFormOpen: Dispatch<SetStateAction<boolean>>;
	setPhoneNumber: Dispatch<SetStateAction<string | null>>;
}) {
	const { userData } = useUserStore();
	const { t } = useTranslation();
	const { mutate: generateVerificationUrl } =
		useTelegramControllerGenerateVerificationUrl();

	const form = useForm<StaffTelegramSchemaType>({
		resolver: zodResolver(staffTelegramSchema()),
		mode: 'onChange',
	});

	useEffect(() => {
		if (userData?.phone_number) {
			form.setValue('phoneNumber', userData.phone_number, {
				shouldValidate: true,
				shouldDirty: true,
			});
		}
	}, [userData?.phone_number]);

	const onSubmit = (data: StaffTelegramSchemaType) => {
		generateVerificationUrl(
			{
				data: {
					phoneNumber: data.phoneNumber,
					worker_id: userData?.worker_id,
				},
			},
			{
				onSuccess: (response) => {
					const telegramURL = response as unknown as string;
					if (telegramURL) {
						window.open(telegramURL, 'authWindow', 'width=500,height=600');
						setIsOtpFormOpen(true);
						setPhoneNumber(data.phoneNumber);
					}
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	const {
		formState: { isValid, errors },
	} = form;

	const handleLogOut = useCallback(() => {
		removeRefreshToken();
		removeAccessToken();
		window.location.href = '/login';
	}, []);

	return (
		<motion.div
			key="url-form"
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.3, ease: 'easeOut' }}
		>
			<DialogHeader className="px-2 items-center">
				<picture>
					<source
						media="(prefers-color-scheme: dark)"
						srcSet="/images/telegram.webp"
					/>
					<img className="w-10 block" src="/images/telegram.webp" alt="telegram" />
				</picture>
			</DialogHeader>
			<Form {...form}>
				<h1 className="text-center py-2 font-normal text-xl">
					{t('Telefon raqamingizni kiriting')}
				</h1>
				<p className="text-center text-sm text-gray-500">
					{t(
						"Telegram hisobingizni bog'lash uchun telefon raqamingizni kiriting. Sizni Telegram ilovasiga yo'nalitiramiz, u yerda tasdiqlash kodini olasiz.",
					)}
				</p>
				<form
					onSubmit={form.handleSubmit(onSubmit)}
					className="flex flex-col gap-6 p-4"
				>
					<FormField
						control={form.control}
						name="phoneNumber"
						render={({ field }) => (
							<FormItem className="flex flex-col items-start space-y-2">
								<FormLabel isRequired htmlFor="phoneNumber">
									{t('Tel')}
								</FormLabel>
								<FormControl>
									<PhoneInput
										{...field}
										id="phoneNumber"
										className={errors.phoneNumber && 'border-destructive'}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<Button
						size="lg"
						className="w-full font-medium"
						disabled={!isValid}
						type="submit"
					>
						{t('Telegramga o‘tish')}
					</Button>
					<div className="flex justify-end items-center gap-2">
						<p className="cursor-pointer text-blue-500" onClick={handleLogOut}>
							{t('Chiqish')}
						</p>
					</div>
				</form>
			</Form>
		</motion.div>
	);
}
