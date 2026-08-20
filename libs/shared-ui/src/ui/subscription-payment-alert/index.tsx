import {
	handleApiError,
	removeAccessToken,
	removeRefreshToken,
	useAuthControllerUpdateUserInfo,
	useSubscriptionControllerGetPaymentLink,
} from '@esm-front/shared';
import { CombinedPermissions, UserInfoEnum } from '@esm-front/shared/enum';
import type {
	TPaymentLinkResponse,
	UserDataProps,
} from '@esm-front/shared/types';
import { useQueryClient } from '@tanstack/react-query';
import { AlertTriangleIcon, LogOut } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
	AlertDialog,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from '../alert-dialog';
import { Button } from '../button';
import { Label } from '../label';
import { ReactSelect } from '../react-select';

export interface SubscriptionPaymentAlertProps {
	userData: UserDataProps | undefined;
	userUpdate: (update: Partial<UserDataProps>) => void;
}

export const SubscriptionPaymentAlert = ({
	userData,
	userUpdate,
}: SubscriptionPaymentAlertProps) => {
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const { t } = useTranslation();

	const [isSubscriptionActive, setIsSubscriptionActive] = useState<
		boolean | null
	>(null);
	const [isChecking, setIsChecking] = useState(true);

	const updateUserInformation = useAuthControllerUpdateUserInfo();

	const isBusinessOwner = userData?.isBusinessOwner;
	const userPermissions = userData?.user_permissions;
	const userBranches = userData?.branches;
	const activeBranch = userBranches?.find(
		(branch) => branch.id === userData?.active_branch_id,
	);

	const hasSubscriptionOwnerPermission = [
		CombinedPermissions.READ_SUBSCRIPTION,
		CombinedPermissions.UPDATE_SUBSCRIPTION,
	].some((permission) => userPermissions?.includes(permission));

	const currentSubscriptions = useMemo(
		() => activeBranch?.organization?.subscription ?? [],
		[activeBranch],
	);

	// Target the subscription that actually needs paying (PAST_DUE first, then
	// ACTIVE) rather than a non-deterministic [0] that could be a CANCELED one.
	const subscriptionId =
		currentSubscriptions.find((s) => s.status === 'PAST_DUE')?.id ??
		currentSubscriptions.find((s) => s.status === 'ACTIVE')?.id ??
		currentSubscriptions?.[0]?.id;

	const branchOrganizationOptions = useMemo(() => {
		if (!userBranches?.length) return [];
		return userBranches.map((branch) => ({
			label: `${branch.organization.name} (${branch.name})`,
			value: branch.id,
		}));
	}, [userBranches]);

	const { refetch: fetchPaymentLink, isLoading: isPaymentLinkLoading } =
		useSubscriptionControllerGetPaymentLink<TPaymentLinkResponse>(
			subscriptionId as string,
			{
				query: {
					enabled: false,
					queryKey: ['payment-generated-link', { subscriptionId }],
				},
			},
		);

	const handleLogOut = () => {
		removeAccessToken();
		removeRefreshToken();
		queryClient.clear(); // clear cache
		navigate('/login');
	};

	const handleUpdateUser = (id: string) => {
		const selectedOrganizationBranch = userBranches?.find(
			(branch) => branch.id === id,
		);

		if (!selectedOrganizationBranch?.organization.subscription.length) {
			toast.error(
				t('Ushbu filial obunasi mavjud emas') || 'No subscription found',
			);
			return;
		}

		const hasActiveSub =
			selectedOrganizationBranch.organization.subscription.some(
				(s) => s.status === 'ACTIVE',
			);

		if (!hasActiveSub) {
			toast.error(
				t('Ushbu filial obunasi faollashtirilmagan') || 'Subscription inactive',
			);
			return;
		}

		updateUserInformation.mutateAsync(
			{
				id: userData?.id!,
				data: {
					active_branch_id: id,
					active_org_id: userData?.active_org_id!,
					user_type: UserInfoEnum.USER,
				},
			},
			{
				onSuccess: () => {
					userUpdate({ active_branch_id: id });
					toast.success(t('Muvaffaqiyatli yangilandi') || 'Successfully updated');
					queryClient.invalidateQueries({ queryKey: ['user-info'] });
					setIsSubscriptionActive(true);
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	useEffect(() => {
		// Don't run until we have userData
		if (!userData) {
			return;
		}

		if (
			!Array.isArray(currentSubscriptions) ||
			currentSubscriptions.length === 0
		) {
			setIsSubscriptionActive(false);
			setIsChecking(false);
			return;
		}

		const hasActive = currentSubscriptions.some((s) => s.status === 'ACTIVE');
		setIsSubscriptionActive(hasActive);
		setIsChecking(false);
	}, [currentSubscriptions, userData]);

	const isOwnerWithPermission =
		isBusinessOwner || hasSubscriptionOwnerPermission;

	async function handleFetchPaymentInfo() {
		if (!subscriptionId) {
			toast.error(t('Obuna topilmadi') || 'Subscription not found');
			return;
		}

		try {
			const { data, error } = await fetchPaymentLink();
			if (data?.checkout_url) {
				window.open(data.checkout_url, '_blank');
			} else {
				handleApiError(error);
			}
		} catch (err) {
			toast.error(t('Xatolik yuz berdi') || 'An error occurred');
			console.error(err);
		}
	}

	const shouldShowModal =
		!isChecking && isSubscriptionActive === false && userData;

	if (!shouldShowModal) {
		return null;
	}

	return (
		<AlertDialog open={true}>
			<AlertDialogContent className="pointer-events-auto w-full max-w-2xl rounded-2xl overflow-hidden shadow-xl border-0">
				<AlertDialogHeader className="flex flex-col items-center text-center w-full space-y-2">
					<div className="flex items-center justify-center h-16 w-16 rounded-full bg-destructive">
						<AlertTriangleIcon className="h-8 w-8 text-white" />
					</div>

					<AlertDialogTitle className="font-bold text-2xl text-gray-900 mb-2 max-w-md dark:text-gray-100">
						{t('Obuna faollashtirilmagan')}
					</AlertDialogTitle>

					<AlertDialogDescription className="text-gray-600 text-base leading-relaxed mb-6 max-w-xl text-center dark:text-gray-400">
						{isOwnerWithPermission
							? t(
									"Sizning obunangiz muddati tugagan. Ilgari mavjud bo'lgan funksiyalarni davom ettirish uchun obunani yangilashingiz kerak.",
								)
							: t(
									"Ushbu ish joyi obunasi faollashtirilmagan. Iltimos, davom etish uchun ish joyi egasi bilan bog'laning.",
								)}
					</AlertDialogDescription>

					<div className="w-full mb-6 mt-2">
						<Label
							htmlFor="organization-branch"
							className="block text-sm font-medium text-gray-700 mb-2 dark:text-gray-200"
						>
							{t('Tashkilotni tanlang')}
						</Label>
						<ReactSelect
							inputId="organization-branch"
							onChange={(option) => handleUpdateUser(option as string)}
							value={
								branchOrganizationOptions.find(
									(opt) => opt.value === userData?.active_branch_id,
								)?.value
							}
							isOptionDisabled={(option) =>
								option.value === userData?.active_branch_id
							}
							className="w-full"
							placeholder={t('Tashkilotni tanlang')}
							options={branchOrganizationOptions}
							menuPlacement="top"
						/>
					</div>
				</AlertDialogHeader>

				<AlertDialogFooter className="flex flex-col sm:flex-row gap-3 justify-center mt-2">
					{isOwnerWithPermission ? (
						<>
							<Button
								loading={isPaymentLinkLoading}
								onClick={handleFetchPaymentInfo}
								className="dark:text-gray-100"
							>
								{t('Obunani yangilash')}
							</Button>
							<Button
								variant="outline"
								onClick={() =>
									window.open(
										`${window.location.origin}/pricing?subscriptionId=${subscriptionId}`,
										'_blank',
									)
								}
								className="border-gray-300 text-gray-700 hover:bg-gray-50 font-medium py-2.5 px-5 rounded-lg transition-all duration-200 dark:text-gray-200"
							>
								{t("Boshqa tariflarni ko'rish")}
							</Button>
						</>
					) : null}
					<Button icon={<LogOut />} variant="destructive" onClick={handleLogOut}>
						{t('Chiqish')}
					</Button>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
};
