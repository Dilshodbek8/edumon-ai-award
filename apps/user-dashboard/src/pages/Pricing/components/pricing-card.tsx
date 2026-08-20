import { Badge, Button, Card, cn, Separator } from '@esm-front/shared-ui';
import { BillingInterval } from '@esm-front/shared';
import type { CurrencyEnums } from '@esm-front/shared/enum';
import { formatNumberWithSpace } from '@esm-front/shared/utils';
import { BadgeCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface BenefitProps {
	text: string;
	limit?: number;
	checked: boolean;
}

const Benefit = ({ text, limit, checked }: BenefitProps) => (
	<div className="flex items-start gap-2">
		{checked && <BadgeCheck className="size-5 flex-shrink-0" />}
		<span className="font-normal text-sm text-zinc-700 dark:text-zinc-300">
			{text}
			{limit && (
				<Badge variant="outline" className="font-medium ml-2 w-max h-max">
					{formatNumberWithSpace(limit)}
				</Badge>
			)}
		</span>
	</div>
);

interface PricingCardProps {
	tier: string;
	price: ReactNode;
	bestFor: string;
	CTA: string;
	benefits: Array<{ text: string; checked: boolean }>;
	className?: string;
	billingInterval: BillingInterval;
	disabled?: boolean;
	isPopular?: boolean;
	currency?: CurrencyEnums;
	handleUpdateSubscription: () => void;
	limits?: Array<{ text: string; checked: boolean; limit: number }>;
}

export const PricingCard = ({
	tier,
	price,
	bestFor,
	CTA,
	benefits,
	className,
	disabled,
	billingInterval,
	currency,
	isPopular,
	handleUpdateSubscription,
	limits,
}: PricingCardProps) => {
	const { t } = useTranslation();

	const billingIntervalMap: Record<string, string> = {
		[BillingInterval.MONTH]: '/mo',
		[BillingInterval.YEAR]: '/yr',
	};

	return (
		<Card
			className={cn(
				'relative flex h-full w-full flex-col justify-around overflow-hidden border p-8',
				'border-zinc-200 bg-gradient-to-br from-zinc-50/50 to-zinc-100/80 shadow-lg',
				'dark:border-zinc-700 dark:bg-gradient-to-br dark:from-background/50 dark:to-background/80',
				className,
				isPopular && 'border-2 border-primary shadow-sm',
				disabled && 'cursor-not-allowed opacity-20',
			)}
		>
			<div className="flex flex-col items-start border-zinc-200 border-b pb-6 dark:border-zinc-700">
				<span className="mb-2 font-bold xl:text-2xl lg:text-xl text-lg text-zinc-900 dark:text-zinc-50 font-mono">
					{tier} {isPopular && <Badge className="ml-1">{t('Popular')}</Badge>}
				</span>
				<div className="mb-2 flex items-center gap-2 font-medium xl:text-4xl lg:text-3xl text-2xl">
					<span className="font-medium text-sm text-zinc-500 dark:text-zinc-400">
						{currency}
					</span>
					<span className="flex items-center">
						{price ? formatNumberWithSpace(price as number) : null}
						<span className="ml-1 font-medium text-sm text-zinc-500 dark:text-zinc-400">
							{billingIntervalMap[billingInterval]}
						</span>
					</span>
				</div>
				<span className="font-medium text-sm text-zinc-600 dark:text-zinc-400">
					{bestFor}
				</span>
			</div>

			<div className="flex flex-grow flex-col space-y-4 py-6">
				{limits?.map((limit, index) => (
					<Benefit key={index} {...limit} />
				))}
			</div>

			<Separator className="my-4 border" />

			<div className="flex flex-grow flex-col space-y-4 py-6">
				{benefits?.map((benefit, index) => (
					<Benefit key={index} {...benefit} />
				))}
			</div>

			<Button type="button" onClick={handleUpdateSubscription} disabled={disabled}>
				{CTA}
			</Button>
		</Card>
	);
};
