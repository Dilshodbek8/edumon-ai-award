import {
	handleApiError,
	type UpdateUserDto,
	useAuthControllerUpdateUserInfo,
	useFileControllerDelete,
	useFileControllerFindOne,
	useFileControllerUploadFile,
} from '@esm-front/shared';
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	cn,
	defaultProfileImage,
	FileUploader,
	Form,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	PhoneInput,
	useConfirm,
} from '@esm-front/shared-ui';
import { UserInfoEnum } from '@esm-front/shared/enum';
import type { UploadedFileInfoProps } from '@esm-front/shared/types';
import { hasTruthyValues } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../main';
import useUserStore from '../../../store/useUserDataStore';
import { type ProfileFormSchemaType, profileSchema } from '../schema';

export const ProfileForm = () => {
	const { t } = useTranslation();
	const patchMutation = useAuthControllerUpdateUserInfo();

	const form = useForm<ProfileFormSchemaType>({
		resolver: zodResolver(profileSchema(t)),
		mode: 'onChange',
	});

	const { userData } = useUserStore();

	const deleteMutation = useFileControllerDelete();
	const postMutation = useFileControllerUploadFile();

	const { data: file, isLoading } = useFileControllerFindOne<string>(
		userData?.photo?.id!,
		{ redirect: 'false' },
		{
			query: {
				enabled: !!userData?.photo?.id,
			},
		},
	);

	const confirm = useConfirm();

	const {
		handleSubmit,
		control,
		reset,
		setValue,
		formState: { isDirty, isValid },
	} = form;

	const fields = useWatch({ control: control });

	useEffect(() => {
		if (userData) {
			reset({
				first_name: userData.first_name,
				last_name: userData.last_name,
				photo: userData?.photo?.id! || undefined,
				phone_number: userData?.phone_number,
			});
		}
	}, [userData]);

	function handleOnSubmit(data: ProfileFormSchemaType) {
		// Profile Picture upload
		if (data?.file) {
			postMutation.mutate(
				{
					data: {
						org_id: userData?.active_org_id!,
						file: data.file,
					},
				},
				{
					onSuccess: (fileResponse) => {
						const typedRes = fileResponse as unknown as UploadedFileInfoProps;
						toast.success('File uploaded successfully');
						const fileId = typedRes.id;
						// Proceed with updating the profile with the uploaded file ID
						const payload = {
							first_name: data.first_name!,
							last_name: data.last_name!,
							photo: fileId as string,
							phone_number: data?.phone_number!,
							user_type: UserInfoEnum.ADMINISTRATION,
							active_branch_id: (userData?.active_branch_id as string) || undefined,
							active_org_id: userData?.active_org_id || undefined,
						};
						// @ts-expect-error Remove active_branch_id and active_org_id from payload
						handleSave(payload);
					},
					onError: () => {
						toast.warn(
							t('Faylni yuklashda xatolik yuz berdi. Fayl hajmi juda katta.'),
						);
					},
				},
			);
		} else {
			const payload = {
				first_name: data.first_name!,
				last_name: data.last_name!,
				photo: data.photo as string,
				phone_number: data?.phone_number!,
				user_type: UserInfoEnum.ADMINISTRATION,
				active_branch_id: (userData?.active_branch_id as string) || undefined,
				active_org_id: userData?.active_org_id || undefined,
			};
			// @ts-expect-error Remove active_branch_id and active_org_id from payload
			handleSave(payload);
		}
	}

	// Update user info
	function handleSave(payload: UpdateUserDto) {
		if (postMutation.isPending) return;

		if (!userData?.worker_id && !userData?.id) {
			toast.error('Auth user ID or worker ID not found');
			return;
		}

		patchMutation.mutateAsync(
			{ id: userData?.worker_id || userData?.id!, data: payload },
			{
				onSuccess: () => {
					toast.success(t('Profile muvaffaqiyatli yangilandi'));
					queryClient.invalidateQueries({ queryKey: ['admin-info'] });
				},
				onError: (err: unknown) => handleApiError(err),
			},
		);
	}

	function handCancel() {
		if (isDirty) {
			confirm({
				title: t("Bu amal o'zgarishlarni bekor qiladi"),
				body: t("Saqlanmagan o'zgarishlarni o'chirmoqchimisiz?"),
				actionButton: t('Yopish'),
				cancelButton: t('Bekor qilish'),
			}).then(() => {
				reset({}, { keepDirty: true });
			});
		}
	}

	function checkProfileImage() {
		if (fields?.file_preview_url) return fields?.file_preview_url;
		if (hasTruthyValues(userData?.photo!)) return file;
		return defaultProfileImage;
	}

	function handleDeletePhoto() {
		const payload: UpdateUserDto = {
			first_name: userData?.first_name!,
			last_name: userData?.last_name!,
			photo: undefined,
			phone_number: userData?.phone_number!,
			active_branch_id: userData?.active_branch_id as string,
			active_org_id: userData?.active_org_id!,
			user_type: UserInfoEnum.ADMINISTRATION,
		};
		deleteMutation.mutate(
			{ idOrPath: userData?.photo?.id! },
			{
				onSuccess: () => handleSave(payload),
				onError: (err) =>
					handleApiError(err, t('Faylni o‘chirishda xatolik yuz berdi.')),
			},
		);
	}

	return (
		<Form {...form}>
			<form onSubmit={handleSubmit(handleOnSubmit)}>
				<Card className="mx-auto w-full max-w-3xl">
					<CardHeader>
						<CardTitle className="xl:text-xl md:text-lg text-base font-semibold">
							{t("Shaxsiy ma'lumotlar")}
						</CardTitle>
						<CardDescription>
							{t(
								"Bu yerda rasm va shaxsiy maʼlumotlaringizni o'zgartirishingiz mumkun.",
							)}
						</CardDescription>
					</CardHeader>
					<CardContent className="space-y-8">
						<div className="flex responsive-mobile:flex-col items-center justify-between space-x-4">
							<div className="flex flex-col items-start justify-center">
								{/* User Photo */}
								<Avatar className="mx-auto h-16 w-16 text-center">
									<AvatarImage
										className={cn('h-full w-full object-cover', {
											'animate-pulse bg-muted': isLoading,
										})}
										src={checkProfileImage()}
									/>
									<AvatarFallback className="text-xs">{t('Rasm yo‘q')}</AvatarFallback>
								</Avatar>
								<Button
									type="button"
									variant="link"
									loading={deleteMutation.isPending}
									disabled={!fields.photo}
									onClick={handleDeletePhoto}
									className="mt-2 text-red-500 underline"
								>
									{t("O'chirish")}
								</Button>
							</div>
							{/* Photo Field */}
							<FormField
								control={control}
								name="file"
								render={({ field }) => {
									return (
										<FormItem>
											<FormControl>
												<FileUploader
													accept={{
														'image/png': ['.png'],
														'image/jpeg': ['.jpg', '.jpeg'],
														'image/gif': ['.gif'],
													}}
													isImageVisible={false}
													onValueChange={(file, previewUrl) => {
														setValue('file_preview_url', previewUrl);
														file && field.onChange(file);
													}}
												/>
											</FormControl>
										</FormItem>
									);
								}}
							/>
						</div>

						<div className="grid md:grid-cols-2 grid-cols-1 gap-4">
							<div className="space-y-2">
								<FormInput
									control={control}
									name="first_name"
									isRequired={true}
									label={t('Ismi')}
								/>
							</div>
							<div className="space-y-2">
								<FormInput
									control={control}
									name="last_name"
									isRequired={true}
									label={t('Familiya')}
								/>
							</div>

							<div className="space-y-2">
								<FormField
									render={({ field }) => (
										<FormItem>
											<FormLabel htmlFor="phone_number" isRequired>
												{t('Tel')}
											</FormLabel>
											<FormControl>
												<PhoneInput {...field} id="phone_number" name="phone_number" />
											</FormControl>
										</FormItem>
									)}
									name="phone_number"
								/>
							</div>
						</div>

						<div className="flex justify-end space-x-4">
							<Button type="reset" onClick={handCancel} variant="outline">
								{t('Bekor qilish')}
							</Button>
							<Button
								loading={postMutation.isPending || patchMutation.isPending}
								disabled={!isDirty || !isValid}
								type="submit"
							>
								{t('Saqlash')}
							</Button>
						</div>
					</CardContent>
				</Card>
			</form>
		</Form>
	);
};
