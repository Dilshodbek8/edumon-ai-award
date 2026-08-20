'use client';

import { useTranslationHook } from '@esm-front/shared/hooks';
import { useSubscriptionControllerFindAllPlans } from '@esm-front/shared';
import { cn } from '@esm-front/shared-ui';
import { BillingInterval } from '@esm-front/shared';
import type { TPlanType } from '@esm-front/shared/types';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PricingCard } from './pricing-card';
import { PricingSkeletonCard } from './pricing-skeleton-card';
import { PricingTab } from './pricing-tabs';

const FREQUENCIES = [BillingInterval.MONTH, BillingInterval.YEAR];

const Pricing = () => {
	const [selected, setSelected] = useState<BillingInterval>(
		BillingInterval.YEAR,
	);

	const { translate } = useTranslationHook();
	const { t } = useTranslation();

	const { data, isLoading } = useSubscriptionControllerFindAllPlans<
		Array<TPlanType>
	>({ isPublic: true });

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

	return (
		<section id="pricing">
			<div className="flex flex-col items-center gap-8 p-6">
				<div className="space-y-2 text-center">
					<h2 className="font-semibold text-3xl tracking-[-0.015em] md:text-5xl md:leading-[1.05]">
						{t('Markazingiz hajmiga moslang.')}
					</h2>
					<p className="max-w-xl font-medium text-md text-muted-foreground sm:text-base">
						{t(
							"Yashirin to'lov yo'q. Yillik majburiyat yo'q. Birinchi 14 kunda natija bo'lmasa — pul qaytariladi.",
						)}
					</p>
				</div>

				<div className="flex w-fit rounded-full border bg-muted p-1">
					{FREQUENCIES.map((frequency) => (
						<PricingTab
							key={frequency}
							text={frequency}
							selected={selected === frequency}
							setSelected={setSelected}
						/>
					))}
				</div>
			</div>

			<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
				{isLoading
					? [...Array(3)].map((_, i) => <PricingSkeletonCard key={i} />)
					: sortedPlans?.map((plan) => {
							const price = plan?.plan_prices?.find(
								(p) => (p.interval as unknown as BillingInterval) === selected,
							);

							return (
								<PricingCard
									tier={plan?.name}
									billingInterval={selected}
									bestFor={plan?.description || ''}
									CTA={t('Bu plan uchun demo')}
									isPopular={plan?.isPopular}
									price={price?.amount}
									currency={price?.currency_id as never}
									className={cn(!price && 'cursor-not-allowed opacity-20')}
									benefits={plan?.plan_features?.map((feature) => {
										return {
											checked: true,
											text: translate(feature, 'name'),
										};
									})}
									limits={plan?.plan_limits?.map((limit) => {
										return {
											checked: false,
											text: translate(limit?.plan_usage_type, 'description'),
											limit: limit?.limit,
										};
									})}
									disabled={!price}
									key={plan?.id}
								/>
							);
						})}
			</div>
		</section>
	);
};

export default Pricing;
