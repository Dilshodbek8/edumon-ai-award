import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	handleApiError,
	PermissionAction,
	PermissionType,
	useSubscriptionControllerFindAllPlans,
	useSubscriptionControllerFindSubscriptionByOrgId,
	useSubscriptionControllerUpdateSubscription,
} from '@esm-front/shared';
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
	cn,
	DynamicBreadcrumbs,
} from '@esm-front/shared-ui';
import { BillingInterval } from '@esm-front/shared';
import type {
	OrgSubscriptionType,
	TPaymentLinkResponse,
	TPlanType,
} from '@esm-front/shared/types';
import { useQueryClient } from '@tanstack/react-query';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import PermissionChecker from '../../components/permission-handler/permissionChecker';
import AddOnsContent from './components/addons-content';
import { PricingCard } from './components/pricing-card';
import { PricingSkeletonCard } from './components/pricing-skeleton-card';
import { PricingTab } from './components/pricing-tabs';

const FREQUENCIES = [BillingInterval.MONTH, BillingInterval.YEAR];

const Pricing = () => {
	const [selected, setSelected] = useState<BillingInterval>(
		BillingInterval.MONTH,
	);
	const { translate } = useTranslationHook();
	const { t } = useTranslation();
	const queryClient = useQueryClient();
	const { data, isLoading } = useSubscriptionControllerFindAllPlans<
		Array<TPlanType>
	>({ isPublic: true });
	const [currentPlanId] = useQueryState('currentPlanId', parseAsString);

	// Sort plans by minimum price (cheapest first)
	const sortedPlans = data?.sort((a, b) => {
		const minPriceA =
			a?.plan_prices?.length > 0
				? Math.min(...a.plan_prices.map((price) => price.amount))
				: Number.POSITIVE_INFINITY;
		const minPriceB =
			b?.plan_prices?.length > 0
				? Math.min(...b.plan_prices.map((price) => price.amount))
				: Number.POSITIVE_INFINITY;
		return minPriceA - minPriceB;
	});

	const [subscriptionId] = useQueryState('subscriptionId', parseAsString);

	const { userData } = useUserStore();

	// Current subscription usage — used to block switching to a plan whose
	// non-renewable limits (branches/students/storage) are below what the org
	// already uses. Mirrors the backend downgrade guard so the user is warned
	// before clicking rather than getting a rejection toast.
	const { data: currentSub } =
		useSubscriptionControllerFindSubscriptionByOrgId<OrgSubscriptionType>(
			userData?.active_org_id as string,
			{ query: { enabled: !!userData?.active_org_id } },
		);

	const nonRenewableUsage = useMemo(() => {
		const map = new Map<string, number>();
		currentSub?.subscription_usage?.forEach((u) => {
			if (!u.plan_usage_type?.is_renewable) {
				map.set(u.usage_type_id, u.used_amount);
			}
		});
		return map;
	}, [currentSub]);

	const planExceedsCurrentUsage = (plan: TPlanType) =>
		plan?.plan_limits?.some((limit) => {
			const used = nonRenewableUsage.get(limit.plan_usage_type_id);
			return used !== undefined && used > limit.limit;
		}) ?? false;

	const canUpdateSubscription = PermissionChecker({
		action: PermissionAction.UPDATE,
		type: PermissionType.SUBSCRIPTION,
	});

	const updateSubscriptionMutation = useSubscriptionControllerUpdateSubscription(
		{
			mutation: {
				onSuccess: (res) => {
					const typedRes = res as unknown as TPaymentLinkResponse;
					toast.success(t('Link generated successfully'));
					// Plan change applies out-of-band after Payme confirms; invalidate so
					// the subscription view refreshes when the user returns.
					queryClient.invalidateQueries({
						queryKey: ['subscription/organization'],
					});
					window.open(typedRes.checkout_url, '_blank');
				},
				onError: (err) => handleApiError(err),
			},
		},
	);

	const handleUpdateSubscription = (planId: string, plan_price_id: string) => {
		if (!subscriptionId) {
			toast.warning('Subscription id doest not exist');
			return;
		}

		updateSubscriptionMutation.mutateAsync({
			id: subscriptionId,
			data: {
				plan_id: planId,
				plan_price_id,
			},
		});
	};

	return (
		<>
			<div className="p-4">
				<DynamicBreadcrumbs
					limitSubItems={2}
					items={[
						{
							title: t('Rejalarni boshqarish'),
							link: '/settings?current=manage-plans',
						},
						{
							title: t('Tariflar'),
							link: '/pricing',
						},
					]}
				/>
			</div>
			<div className="flex flex-col items-center gap-8 p-6">
				<div className="space-y-2 text-center">
					<h3 className="font-medium text-xl md:text-3xl leading-tight sm:text-5xl sm:leading-tight">
						{t('Oddiy va qulay tariflar')}
					</h3>
					<p className="max-w-xl font-medium text-md text-muted-foreground sm:text-base text-sm">
						{t(
							"O'zingizga mos bo'lgan ta'rifni tanlang va hoziroq foydalanishni boshlang.",
						)}
					</p>
				</div>

				<div className="flex w-fit rounded-full border bg-muted p-1">
					{FREQUENCIES.map((frequency) => (
						<PricingTab
							key={frequency}
							text={frequency}
							selected={selected === (frequency as unknown as BillingInterval)}
							setSelected={setSelected}
						/>
					))}
				</div>
			</div>

			{isLoading ? (
				<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
					{[...Array(3)].map((_, i) => (
						<PricingSkeletonCard key={i} />
					))}
				</div>
			) : (
				<div className="relative px-4">
					<Carousel
						opts={{
							align: 'start',
							loop: true,
						}}
						className="w-full"
					>
						<CarouselContent className="-ml-1 md:-ml-4">
							{sortedPlans?.map((plan) => {
								const price = plan?.plan_prices?.find((p) => p.interval === selected);
								const exceedsUsage = planExceedsCurrentUsage(plan);
								const isDisabled = currentPlanId === plan?.id || !price;

								return (
									<CarouselItem key={plan?.id} className="pl-2 md:pl-4 md:basis-1/3">
										<div className="h-full flex flex-col p-2">
											<PricingCard
												tier={plan?.name}
												billingInterval={selected}
												bestFor={plan?.description}
												CTA={
													exceedsUsage
														? t('Joriy foydalanish limitdan oshib ketgan')
														: t('Tanlash')
												}
												isPopular={plan?.isPopular}
												handleUpdateSubscription={() =>
													handleUpdateSubscription(plan?.id, price?.id as string)
												}
												limits={plan?.plan_limits?.map((limit) => {
													return {
														checked: false,
														text: translate(limit?.plan_usage_type, 'description'),
														limit: limit?.limit,
													};
												})}
												price={price?.amount}
												className={cn('h-full', !price && 'cursor-not-allowed opacity-20')}
												benefits={plan?.plan_features?.map((feature) => {
													return {
														checked: true,
														text: translate(feature, 'name'),
													};
												})}
												disabled={
													isDisabled ||
													exceedsUsage ||
													updateSubscriptionMutation.isPending ||
													!canUpdateSubscription
												}
											/>
										</div>
									</CarouselItem>
								);
							})}
						</CarouselContent>
						<CarouselPrevious className="absolute left-0 top-1/2 z-10 -translate-y-1/2 h-12 w-12 border-2" />
						<CarouselNext className="absolute right-0 top-1/2 z-10 -translate-y-1/2 h-12 w-12 border-2" />
					</Carousel>
				</div>
			)}

			<AddOnsContent />
		</>
	);
};

export default Pricing;
