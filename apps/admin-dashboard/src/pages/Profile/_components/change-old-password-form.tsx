import { useAuthControllerUpdatePassword } from '@esm-front/shared';
import {
	Button,
	Card,
	CardContent,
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
import useUserStore from '../../../store/useUserDataStore';
import {
	type ProfilePasswordFormSchemaType,
	profilePasswordFields,
} from '../schema';

export const ChangeOldPasswordForm = () => {
	const { t } = useTranslation();

	const { userData } = useUserStore();
	const createMutation = useAuthControllerUpdatePassword();

	const form = useForm<ProfilePasswordFormSchemaType>({
		resolver: zodResolver(profilePasswordFields(t)),
		mode: 'onChange',
		defaultValues: {
			password: undefined,
			newPassword: undefined,
			confirmPassword: undefined,
		},
	});

	const {
		handleSubmit,
		formState: { isDirty, isValid },
		reset,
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

	function onSubmit(data: ProfilePasswordFormSchemaType) {
		createMutation.mutate(
			{
				data: {
					id: userData?.worker_id || (userData?.id as string),
					old_passwrd: data?.password.split(' ').join(''),
					new_passwrd: data?.newPassword.split(' ').join(''),
					user_type: UserInfoEnum.ADMINISTRATION,
				},
			},
			{
				onSuccess: () => {
					toast.success(t("Parol muvaffaqiyatli o'zgartirildi"));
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
			<form onSubmit={handleSubmit(onSubmit)}>
				<Card className="mx-auto sm:max-w-500">
					<CardHeader>
						<CardTitle>{t("Parolni o'zgartirish")}</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="flex flex-col gap-4">
							<FormPasswordField
								placeholder={t('Oldingi parolni kiriting')}
								name="password"
								containerClassName="space-y-1"
							/>

							{/* New Password Field */}
							<FormPasswordField
								placeholder={t('Yangi parolni kiriting')}
								containerClassName="space-y-1"
								name="newPassword"
							/>

							{/* Confirm New Password Field */}
							<FormPasswordField
								placeholder={t('Yangi parolni tasdiqlash')}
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
