import {
	handleApiError,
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
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useLogout } from '../../hooks/use-logout';
import { useStudentStore } from '../../store/student-store';
import {
	studentTelegramSchema,
	type StudentTelegramSchemaType,
} from './schema';
import UpdateStudentEducationCentre from './update-student-education-centre';

export default function UrlForm({
	setIsOtpFormOpen,
	setPhoneNumber,
}: {
	setIsOtpFormOpen: Dispatch<SetStateAction<boolean>>;
	setPhoneNumber: Dispatch<SetStateAction<string | null>>;
}) {
	const { studentData } = useStudentStore();
	const containerVariants = {
		hidden: { opacity: 0, y: 20 },
		visible: {
			opacity: 1,
			x: 0,
			transition: {
				duration: 0.3,
				ease: 'easeOut',
			},
		},
		exit: {
			opacity: 0,
			x: -10,
			transition: {
				duration: 0.2,
				ease: 'easeIn',
			},
		},
	};

	const [changeBranch, setChangeBranch] = useState(false);
	const { mutate: generateVerificationUrl } =
		useTelegramControllerGenerateVerificationUrl();
	const { t } = useTranslation();

	const form = useForm<StudentTelegramSchemaType>({
		resolver: zodResolver(studentTelegramSchema()),
		mode: 'onChange',
	});

	useEffect(() => {
		if (studentData?.phone_number) {
			form.setValue('phoneNumber', studentData?.phone_number, {
				shouldValidate: true,
				shouldDirty: true,
			});
		}
	}, [studentData?.phone_number]);

	const onSubmit = (data: StudentTelegramSchemaType) => {
		generateVerificationUrl(
			{
				data: {
					phoneNumber: data.phoneNumber,
					student_id: studentData?.student_id!,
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

	const handleLogOut = useLogout();

	return (
		<AnimatePresence mode="wait">
			{changeBranch ? (
				<motion.div
					key="branch-select"
					variants={containerVariants}
					initial="hidden"
					animate="visible"
					exit="exit"
					className="flex flex-col gap-6 p-5 items-center"
				>
					<UpdateStudentEducationCentre goBack={() => setChangeBranch(false)} />
				</motion.div>
			) : (
				<motion.div
					key="url-form"
					variants={containerVariants}
					initial="hidden"
					animate="visible"
					exit="exit"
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
								render={({ field }) => {
									return (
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
									);
								}}
							/>
							<Button
								size="lg"
								className="w-full font-medium"
								disabled={!isValid}
								type="submit"
							>
								{t('Telegramga o‘tish')}
							</Button>
							<div className="flex justify-between items-center gap-2">
								<p
									className="cursor-pointer text-blue-500"
									onClick={() => setChangeBranch(true)}
								>
									{t('Hisobni almashtirish')}
								</p>
								<p className="cursor-pointer text-blue-500" onClick={handleLogOut}>
									{t('Chiqish')}
								</p>
							</div>
						</form>
					</Form>
				</motion.div>
			)}
		</AnimatePresence>
	);
}
