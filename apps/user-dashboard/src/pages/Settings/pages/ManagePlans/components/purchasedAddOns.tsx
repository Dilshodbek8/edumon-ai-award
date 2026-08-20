import { useTranslationHook, useLocale } from '@esm-front/shared/hooks';
import {
	handleApiError,
	useAddOnControllerGetPurchasedAddOns,
	useAddOnControllerRenewAddon,
} from '@esm-front/shared';
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	cn,
	EmptyPlaceholder,
	Skeleton,
} from '@esm-front/shared-ui';
import type { ExtendedBillingInterval } from '@esm-front/shared/enum';
import type {
	OrgSubscriptionType,
	TPaymentLinkResponse,
	TPurchasedAddOnDto,
	TSubscriptionAddOnStatus,
} from '@esm-front/shared/types';
import { formatCurrency, formatNumberWithSpace } from '@esm-front/shared/utils';
import { intervalOptions } from '@esm-front/shared/variables';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { CheckCircle, Clock, Crown, XCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

function PurchasedAddonsList({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<div
			className={cn(
				'grid gap-4 md:grid-cols-2 lg:grid-cols-3 items-start justify-items-start justify-start',
				className,
			)}
		>
			{children}
		</div>
	);
}

interface Props {
	subscription: OrgSubscriptionType[];
}

export default function PurchasedAddons({ subscription }: Props) {
	const { userData } = useUserStore();

	const { translate } = useTranslationHook();
	const subscriptionId = subscription[0]?.id;
	const planId = subscription[0]?.plan?.id;
	const { currentLocalDateStringLang } = useLocale();

	const {
		data: purchasedAddons,
		isLoading,
		error,
		refetch,
	} = useAddOnControllerGetPurchasedAddOns<TPurchasedAddOnDto[]>(
		{
			organization_id: userData?.active_org_id as string,
		},
		{
			query: {
				enabled: !!userData?.active_org_id,
				queryKey: [
					'purchased-addons',
					{
						organization_id: userData?.active_org_id as string,
					},
				],
			},
		},
	);

	const { mutate: renewAddon, isPending: isRenewing } =
		useAddOnControllerRenewAddon();

	const { t } = useTranslation();

	const statusBadge = (status: TSubscriptionAddOnStatus) => {
		switch (status) {
			case 'ACTIVE':
				return (
					<Badge
						variant="outline"
						className="bg-green-50 text-green-700 border-green-200"
					>
						<CheckCircle className="h-3 w-3 mr-1" />
						{t('Faol')}
					</Badge>
				);
			case 'USED_UP':
				return (
					<Badge
						variant="outline"
						className="bg-amber-50 text-amber-700 border-amber-200"
					>
						<XCircle className="h-3 w-3 mr-1" />
						{t('Tugagan')}
					</Badge>
				);
			case 'EXPIRED':
				return (
					<Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
						<Clock className="h-3 w-3 mr-1" />
						{t('Muddati tugagan')}
					</Badge>
				);
			default:
				return null;
		}
	};

	function handleRenew(subscriptionAddonId: string) {
		renewAddon(
			{ subscriptionAddonId },
			{
				onSuccess: (response: unknown) => {
					const checkoutURL = (response as unknown as TPaymentLinkResponse)
						.checkout_url;
					if (checkoutURL) window.open(checkoutURL);
					refetch();
				},
				onError: (err) => handleApiError(err),
			},
		);
	}

	if (isLoading) {
		return (
			<PurchasedAddonsList className="mt-2 w-full">
				{Array.from({ length: 2 })?.map((_, index) => {
					return (
						<div className="flex flex-col w-full space-y-2" key={index}>
							<Skeleton className="h-44 w-full rounded-xl" />
							<div className="space-y-4">
								<Skeleton className="h-4 w-3/4" />
								<Skeleton className="h-4 w-1/2" />
								<div className="flex items-center space-x-2 pt-2">
									<Skeleton className="h-6 w-16" />
									<Skeleton className="h-6 w-20" />
								</div>
							</div>
						</div>
					);
				})}
			</PurchasedAddonsList>
		);
	}

	if (error) {
		return (
			<EmptyPlaceholder className="shadow-none border-none">
				<EmptyPlaceholder.Icon icon={<XCircle />} />
				<EmptyPlaceholder.Title>
					{t("Qo'shimcha xizmatlarni yuklab bo'lmadi")}
				</EmptyPlaceholder.Title>
				<EmptyPlaceholder.Description>
					{t('Birozdan keyin qayta urinib ko‘ring')}
				</EmptyPlaceholder.Description>
			</EmptyPlaceholder>
		);
	}

	if (!purchasedAddons?.length) {
		return (
			<div className="flex flex-col items-center justify-center py-12 text-center">
				<div className="p-4 bg-muted/30 rounded-full mb-4">
					<Crown className="h-8 w-8 text-muted-foreground" />
				</div>
				<h3 className="text-lg font-medium mb-2">
					{t('Faol xizmatlar mavjud emas')}
				</h3>
				<p className="text-muted-foreground max-w-md">
					{t("Siz hali hech qanday qo'shimcha xizmatni faollashtirmagansiz.")}
					<Link
						to={`/pricing?subscriptionId=${subscriptionId}&currentPlanId=${planId}`}
						className="text-primary font-semibold mx-1"
					>
						«{t('Mavjud xizmatlar')}»
					</Link>
					{`boʻlimidan xizmatlarni tanlash orqali boshlashingiz mumkin.`}
				</p>
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-2">
			<h2 className="text-left font-mono font-semibold xl:text-xl text-lg">
				{t("Faollashtirilgan qo'shimcha xizmatlar")}
			</h2>
			<PurchasedAddonsList>
				{purchasedAddons?.map((purchased) => {
					const addOn = purchased.addOn;
					const remaining = purchased.remaining_amount ?? 0;
					const used = purchased.used_amount ?? 0;
					const total = remaining + used;
					const isExpired = purchased.status === 'EXPIRED';

					return (
						<Card
							key={purchased.id}
							className="overflow-hidden group hover:shadow-md transition-shadow"
						>
							<CardHeader className="pb-3">
								<div className="flex justify-between items-start">
									<CardTitle className="text-lg font-semibold flex items-center gap-2">
										{translate(addOn, 'name')}
										{statusBadge(purchased.status)}
									</CardTitle>
									<div className="p-2 bg-primary/10 rounded-full">
										<Crown className="h-4 w-4 text-primary" />
									</div>
								</div>
							</CardHeader>
							<CardContent>
								<div className="flex flex-col gap-4">
									<div className="flex items-center justify-between">
										<span className="text-muted-foreground text-sm">
											{t('Qolgan kreditlar')}
										</span>
										<Badge variant="secondary">
											{formatNumberWithSpace(remaining)} / {formatNumberWithSpace(total)}
										</Badge>
									</div>

									<div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 p-4 rounded-lg">
										<div className="text-xl font-bold text-center text-foreground">
											{formatCurrency(
												addOn.price,
												currentLocalDateStringLang,
												'UZS',
												0,
												false,
											)}
											{addOn.is_recurring && (
												<span className="text-sm font-normal text-blue-600 block mt-1">
													/
													{
														intervalOptions(t).find(
															(i) =>
																i.value ===
																(addOn.billing_interval as unknown as ExtendedBillingInterval),
														)?.label
													}
												</span>
											)}
										</div>
									</div>

									{translate(addOn, 'description') && (
										<p className="text-sm text-muted-foreground mt-2">
											{translate(addOn, 'description')}
										</p>
									)}

									{isExpired && addOn.is_recurring && (
										<Button
											size="md"
											className="w-full"
											loading={isRenewing}
											onClick={() => handleRenew(purchased.id)}
										>
											{t('Yangilash')}
										</Button>
									)}
								</div>
							</CardContent>
						</Card>
					);
				})}
			</PurchasedAddonsList>
		</div>
	);
}
