import {
	handleApiError,
	type UpdateUserDto,
	useAuthControllerUpdateUserInfo,
	useFileControllerDelete,
	useFileControllerUploadFile,
} from '@esm-front/shared';
import { useFileUrl } from '@esm-front/shared/hooks';
import { UserInfoEnum } from '@esm-front/shared/enum';
import type { UploadedFileInfoProps } from '@esm-front/shared/types';
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
	Button,
	cn,
	defaultProfileImage,
	useConfirm,
	Wrapper,
} from '@esm-front/shared-ui';
import { Camera, Loader2, ShieldCheck, Trash2 } from 'lucide-react';
import { type ChangeEvent, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../main';
import useUserStore from '../../store/useUserDataStore';
import { ChangeOldPasswordForm } from './_components/change-old-password-form';
import { ProfileForm } from './_components/profile-form';

function getInitials(first?: string | null, last?: string | null) {
	const f = (first ?? '').trim().charAt(0).toUpperCase();
	const l = (last ?? '').trim().charAt(0).toUpperCase();
	const result = `${f}${l}`;
	return result || '?';
}

export default function ProfilePage() {
	const { t } = useTranslation();
	const { userData, updateUserInfo } = useUserStore();
	const fileInputRef = useRef<HTMLInputElement>(null);
	const confirm = useConfirm();

	const { url: photoUrl, isLoading: isPhotoLoading } = useFileUrl({
		fileId: userData?.photo?.id,
	});

	const uploadMutation = useFileControllerUploadFile();
	const updateUserMutation = useAuthControllerUpdateUserInfo();
	const deleteFileMutation = useFileControllerDelete();

	const isUploading = uploadMutation.isPending || updateUserMutation.isPending;
	const hasPhoto = !!userData?.photo?.id;
	const fullName =
		`${userData?.first_name ?? ''} ${userData?.last_name ?? ''}`.trim() ||
		t('Foydalanuvchi');
	const roleLabel = userData?.isBusinessOwner ? t('Egasi') : t('Foydalanuvchi');

	const persistPhoto = (photoId?: string) => {
		const payload: UpdateUserDto = {
			first_name: userData?.first_name!,
			last_name: userData?.last_name!,
			photo: photoId,
			phone_number: userData?.phone_number!,
			active_branch_id: userData?.active_branch_id as string,
			active_org_id: userData?.active_org_id!,
			user_type: UserInfoEnum.USER,
		};
		updateUserMutation.mutate(
			{ id: userData?.id!, data: payload },
			{
				onSuccess: () => {
					queryClient.invalidateQueries({ queryKey: ['user-info'] });
					updateUserInfo(payload);
					toast.success(
						photoId ? t('Profil rasmi yangilandi') : t("Profil rasmi o'chirildi"),
					);
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		event.target.value = '';
		if (!file) return;
		uploadMutation.mutate(
			{ data: { org_id: userData?.active_org_id!, file } },
			{
				onSuccess: (response) => {
					const typed = response as unknown as UploadedFileInfoProps;
					persistPhoto(typed?.id);
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	const handleDeletePhoto = async () => {
		if (!userData?.photo?.id) return;
		await confirm({
			title: t("Profil rasmini o'chirmoqchimisiz?"),
			body: t("Bu amalni qaytarib bo'lmaydi"),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			deleteFileMutation.mutate(
				{ idOrPath: userData!.photo!.id },
				{
					onSuccess: () => persistPhoto(undefined),
					onError: (err) => handleApiError(err),
				},
			);
		});
	};

	const triggerFilePicker = () => fileInputRef.current?.click();

	return (
		<Wrapper>
			<div className="grid grid-cols-1 gap-5 md:grid-cols-[300px_1fr]">
				<aside className="md:sticky md:top-4 md:self-start">
					<div className="flex flex-col items-center gap-4 rounded-2xl border border-border/60 bg-card/40 p-6 backdrop-blur-sm">
						<div className="relative">
							<button
								type="button"
								onClick={triggerFilePicker}
								disabled={isUploading}
								aria-label={t("Profil rasmini o'zgartirish")}
								className={cn(
									'group relative block h-28 w-28 overflow-hidden rounded-full border border-border/60 ring-2 ring-background',
									'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
									isUploading && 'pointer-events-none opacity-70',
								)}
							>
								<Avatar className="h-full w-full">
									<AvatarImage
										src={hasPhoto ? photoUrl : defaultProfileImage}
										alt={fullName}
										className={cn(
											'h-full w-full object-cover',
											isPhotoLoading && 'animate-pulse bg-muted',
										)}
									/>
									<AvatarFallback className="text-2xl font-medium text-muted-foreground">
										{getInitials(userData?.first_name, userData?.last_name)}
									</AvatarFallback>
								</Avatar>
								<span
									className={cn(
										'absolute inset-0 flex items-center justify-center bg-black/45 text-white opacity-0 transition-opacity',
										'group-hover:opacity-100 group-focus-visible:opacity-100',
									)}
									aria-hidden="true"
								>
									{isUploading ? (
										<Loader2 className="h-6 w-6 animate-spin" />
									) : (
										<Camera className="h-6 w-6" />
									)}
								</span>
							</button>
							<input
								ref={fileInputRef}
								type="file"
								accept="image/png,image/jpeg,image/gif"
								className="hidden"
								onChange={handleFileChange}
							/>
						</div>

						<div className="flex flex-col items-center gap-1.5 text-center">
							<h2 className="text-lg font-semibold leading-tight text-foreground">
								{fullName}
							</h2>
							{userData?.phone_number && (
								<p className="text-xs text-muted-foreground">{userData.phone_number}</p>
							)}
							<span
								className={cn(
									'mt-1 inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary',
								)}
							>
								<ShieldCheck className="h-3 w-3" />
								{roleLabel}
							</span>
						</div>

						{hasPhoto && (
							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={handleDeletePhoto}
								loading={deleteFileMutation.isPending}
								className="gap-1.5 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
							>
								<Trash2 className="h-3.5 w-3.5" />
								{t("Rasmni o'chirish")}
							</Button>
						)}
					</div>
				</aside>

				<main className="flex flex-col gap-5">
					<ProfileForm />
					<ChangeOldPasswordForm />
				</main>
			</div>
		</Wrapper>
	);
}
