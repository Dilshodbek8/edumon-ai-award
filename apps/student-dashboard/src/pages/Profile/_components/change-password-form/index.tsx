import { useAuthControllerUpdatePassword } from '@esm-front/shared';
import {
	Button,
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
	Form,
	FormPasswordField,
} from '@esm-front/shared-ui';
import { UserInfoEnum } from '@esm-front/shared/enum';
import { zodResolver } from '@hookform/resolvers/zod';
import { AxiosError } from 'axios';
import { useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useBeforeUnload } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStudentStore } from '../../../../store/student-store';
import {
	profilePasswordFields,
	type ProfilePasswordFormSchemaType,
} from '../../schema';

export const ChangePasswordForm = () => {
	const { t } = useTranslation();
	const form = useForm<ProfilePasswordFormSchemaType>({
		resolver: zodResolver(profilePasswordFields(t)),
		mode: 'onChange',
		defaultValues: {
			password: undefined,
			newPassword: undefined,
			confirmPassword: undefined,
		},
	});

	const createMutation = useAuthControllerUpdatePassword();

	const { studentData, saveStudentData } = useStudentStore();

	const {
		reset,
		handleSubmit,
		formState: { isDirty, isValid },
	} = form;

	useBeforeUnload(
		useCallback(
			(event: BeforeUnloadEvent) => {
				if (isDirty) {
					event.preventDefault();
					event.returnValue = t("Saqlanmagan o'zgarishlar mavjud");
				}
			},
			[isDirty, t],
		),
	);

	function handleOnSubmit(values: ProfilePasswordFormSchemaType) {
		createMutation.mutate(
			{
				data: {
					id: studentData?.id!,
					old_passwrd: values?.password.split(' ').join(''),
					new_passwrd: values?.newPassword.split(' ').join(''),
					user_type: UserInfoEnum.STUDENT,
				},
			},
			{
				onSuccess: () => {
					toast.success(t("Parol muvaffaqiyatli o'zgartirildi"));
					// Optimistically clear the default-password flag so the
					// MainLayout banner disappears immediately. Backend has
					// already flipped it in updatePassword and busted the
					// user-info Redis cache, but the in-memory store needs
					// the local update to re-render without waiting on the
					// next /auth/info fetch.
					if (studentData) {
						saveStudentData({
							...studentData,
							is_default_password: false,
						});
					}
					reset();
				},
				onError: (res) => {
					if (res instanceof AxiosError) {
						toast.error(res.response?.data?.message);
					}
				},
			},
		);
	}

	return (
		<Form {...form}>
			<form onSubmit={handleSubmit(handleOnSubmit)}>
				<Card className="mx-auto sm:max-w-500">
					<CardHeader>
						<CardTitle className="xl:text-xl lg:text-lg text-base">
							{t('Parol sozlamalari')}
						</CardTitle>
						<CardDescription className="xl:text-base lg:text-sm text-xs">
							{t("Bu bo'limdan parolingizni o'zgartirishingiz mumkun")}
						</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="flex flex-col gap-4">
							<FormPasswordField
								placeholder={t('Joriy parol')}
								name="password"
								containerClassName="space-y-1"
							/>

							{/* New Password Field */}
							<FormPasswordField
								placeholder={t('Yangi parolingizni kiriting')}
								containerClassName="space-y-1"
								name="newPassword"
							/>

							{/* Confirm New Password Field */}
							<FormPasswordField
								placeholder={t('Yangi parolni qayta kiriting')}
								containerClassName="space-y-1"
								name="confirmPassword"
							/>
						</div>
					</CardContent>
					<CardFooter className="flex justify-end gap-2">
						<Button variant="outline" type="reset" onClick={() => reset()}>
							{t('Bekor qilish')}
						</Button>
						<Button
							disabled={createMutation.isPending || !isDirty || !isValid}
							type="submit"
						>
							{t('Saqlash')}
						</Button>
					</CardFooter>
				</Card>
			</form>
		</Form>
	);
};
