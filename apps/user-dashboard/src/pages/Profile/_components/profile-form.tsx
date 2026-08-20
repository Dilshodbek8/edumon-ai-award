import {
	handleApiError,
	type UpdateUserDto,
	useAuthControllerUpdateUserInfo,
} from '@esm-front/shared';
import {
	Button,
	Form,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	PhoneInput,
	useConfirm,
} from '@esm-front/shared-ui';
import { UserInfoEnum } from '@esm-front/shared/enum';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../main';
import useUserStore from '../../../store/useUserDataStore';
import { type ProfileFormSchemaType, profileSchema } from '../schema';

export const ProfileForm = () => {
	const { t } = useTranslation();
	const { userData, updateUserInfo } = useUserStore();
	const patchMutation = useAuthControllerUpdateUserInfo();
	const confirm = useConfirm();

	const form = useForm<ProfileFormSchemaType>({
		resolver: zodResolver(profileSchema(t)),
		mode: 'onChange',
	});

	const {
		handleSubmit,
		control,
		reset,
		formState: { isDirty, isValid },
	} = form;

	useEffect(() => {
		if (userData) {
			reset({
				first_name: userData.first_name,
				last_name: userData.last_name,
				photo: userData?.photo?.id || undefined,
				phone_number: userData?.phone_number,
			});
		}
	}, [userData, reset]);

	const onSubmit = (data: ProfileFormSchemaType) => {
		const payload: UpdateUserDto = {
			first_name: data.first_name!,
			last_name: data.last_name!,
			photo: data.photo || undefined,
			phone_number: data.phone_number!,
			active_branch_id: userData?.active_branch_id as string,
			active_org_id: userData?.active_org_id!,
			user_type: UserInfoEnum.USER,
		};
		patchMutation.mutate(
			{ id: userData?.id!, data: payload },
			{
				onSuccess: () => {
					queryClient.invalidateQueries({ queryKey: ['user-info'] });
					updateUserInfo(payload);
					toast.success(t('Profil muvaffaqiyatli yangilandi'));
					reset(data);
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	const handleCancel = () => {
		if (!isDirty) return;
		confirm({
			title: t("Bu amal o'zgarishlarni bekor qiladi"),
			body: t("Saqlanmagan o'zgarishlarni o'chirmoqchimisiz?"),
			actionButton: t('Yopish'),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			reset({
				first_name: userData?.first_name,
				last_name: userData?.last_name,
				photo: userData?.photo?.id || undefined,
				phone_number: userData?.phone_number,
			});
		});
	};

	return (
		<Form {...form}>
			<form
				onSubmit={handleSubmit(onSubmit)}
				className="rounded-2xl border border-border/60 bg-card/40 p-5 backdrop-blur-sm"
				autoComplete="off"
			>
				<header className="mb-5 flex flex-col gap-1">
					<h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-primary">
						{t("Shaxsiy ma'lumotlar")}
					</h3>
					<p className="text-xs text-muted-foreground">
						{t('Ismingiz, familiyangiz va aloqa raqamingizni boshqaring')}
					</p>
				</header>

				<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
					<FormInput
						control={control}
						name="first_name"
						isRequired
						label={t('Ismi')}
					/>
					<FormInput
						control={control}
						name="last_name"
						isRequired
						label={t('Familiya')}
					/>
					<FormField
						control={control}
						name="phone_number"
						render={({ field }) => (
							<FormItem className="md:col-span-2">
								<FormLabel htmlFor="phone_number" isRequired>
									{t('Telefon raqami')}
								</FormLabel>
								<FormControl>
									<PhoneInput {...field} id="phone_number" />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>

				<div className="mt-6 flex items-center justify-end gap-3 border-t border-border/40 pt-4">
					<Button
						type="button"
						variant="outline"
						onClick={handleCancel}
						disabled={!isDirty || patchMutation.isPending}
					>
						{t('Bekor qilish')}
					</Button>
					<Button
						type="submit"
						loading={patchMutation.isPending}
						disabled={!isDirty || !isValid}
					>
						{t('Saqlash')}
					</Button>
				</div>
			</form>
		</Form>
	);
};
