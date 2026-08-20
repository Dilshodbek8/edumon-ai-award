import type React from 'react';

import { useTranslationHook, useLocale } from '@esm-front/shared/hooks';
import { Card, Label, Progress } from '@esm-front/shared-ui';
import type { OrgSubscriptionType } from '@esm-front/shared/types';
import { formatNumberWithSpace } from '@esm-front/shared/utils';
import { CalendarIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatDateRange } from '../utils/formatSubscriptionDates';
import PurchasedAddons from './purchasedAddOns';

interface Props {
	subscription: OrgSubscriptionType[];
}

const PlanUsage: React.FC<Props> = ({ subscription }) => {
	const { t } = useTranslation();
	const { translate } = useTranslationHook();
	const { currentLocale } = useLocale();

	const getProgressColor = (usedAmount: number, planLimit: number) => {
		const percentage = (usedAmount / planLimit) * 100;
		if (percentage < 50) return 'bg-green-500';
		if (percentage < 85) return 'bg-amber-500';
		return 'bg-red-500';
	};

	return (
		<div className="w-full h-full flex flex-col">
			<div className="mb-6 space-y-2">
				<h1 className="font-semibold xl:text-xl text-lg my-2">
					{t('Foydalanish')}
				</h1>
				<p className="text-muted-foreground lg:text-base text-sm">
					{t("Rejadan foydalanish bo'yicha hisobot")}
				</p>
			</div>

			<Card className="p-4 bg-muted/50 border">
				{subscription?.map((subscriptionData) => (
					<div key={subscriptionData.id} className="flex flex-col gap-3 my-2">
						{subscriptionData?.subscription_usage?.map((subscriptionUsage) => {
							const { formattedStart, formattedEnd } = formatDateRange(
								subscriptionUsage.period_start,
								subscriptionUsage.period_end,
								currentLocale,
							);

							const usedAmount = subscriptionUsage.used_amount;

							const planLimit = subscriptionData.plan.plan_limits?.find(
								(limit) =>
									limit.plan_usage_type_id === subscriptionUsage.plan_usage_type?.id,
							);

							const progressColor = getProgressColor(usedAmount, planLimit?.limit!);

							return (
								<div
									key={subscriptionUsage.id}
									className="overflow-hidden flex flex-col gap-1 mb-4"
								>
									<h3 className="font-semibold text-base">
										{translate(subscriptionUsage.plan_usage_type, 'description')}
									</h3>

									<div className="flex flex-col justify-center gap-3">
										<div className="flex justify-between items-center">
											<span className="text-sm font-normal">
												{t('Ishlatilgan miqdor')}
											</span>
											<span className="text-sm font-semibold">
												{formatNumberWithSpace(usedAmount)} /{' '}
												{formatNumberWithSpace(planLimit?.limit!)}
											</span>
										</div>
										<Progress
											value={(usedAmount / planLimit?.limit!) * 100}
											className="h-2 rounded-full bg-slate-200 dark:bg-slate-600"
											indicatorClassName={progressColor}
										/>
									</div>

									<div className="flex items-center gap-3">
										{subscriptionUsage.plan_usage_type?.is_renewable && (
											<>
												<div className="flex items-center">
													<CalendarIcon className="mr-1 h-4 w-4" />
													<Label className="font-normal text-sm">
														{t('Foydalanish muddati')}
													</Label>
												</div>
												<div className="text-sm font-normal flex items-center gap-3">
													<span>{formattedStart}</span> <span>{formattedEnd}</span>
												</div>
											</>
										)}
									</div>
								</div>
							);
						})}
					</div>
				))}
			</Card>

			<PurchasedAddons subscription={subscription} />
		</div>
	);
};

export default PlanUsage;
