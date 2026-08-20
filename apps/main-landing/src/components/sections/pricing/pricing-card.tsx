'use client';

import { Badge, buttonVariants, Card, cn } from '@esm-front/shared-ui';
import { BillingInterval } from '@esm-front/shared';
import type { CurrencyEnums } from '@esm-front/shared/enum';
import { formatNumberWithSpace } from '@esm-front/shared/utils';
import { BadgeCheck } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface BenefitProps {
	text: string;
	limit?: number;
	checked: boolean;
}

const Benefit = ({ text, limit, checked }: BenefitProps) => (
	<div className="flex items-start gap-2">
		{checked ? (
			<BadgeCheck className="size-5 flex-shrink-0 text-brand" />
		) : (
			<span
				aria-hidden
				className="flex size-5 flex-shrink-0 items-center justify-center"
			>
				<span className="size-1.5 rounded-full bg-brand/40" />
			</span>
		)}
		<span className="font-light text-sm text-zinc-700 dark:text-zinc-300">
			{text}
			{limit && (
				<span className="ml-1 font-medium tabular-nums">
					{formatNumberWithSpace(limit)}
				</span>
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
	limits?: Array<{ text: string; checked: boolean }>;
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
	limits,
}: PricingCardProps) => {
	const billingIntervalMap: Record<string, string> = {
		[BillingInterval.MONTH]: '/mo',
		[BillingInterval.YEAR]: '/yr',
	};

	const { t } = useTranslation();

	return (
		<Card
			className={cn(
				'relative flex h-full w-full min-w-64 flex-col justify-around overflow-hidden border p-8',
				'border-zinc-200 bg-gradient-to-br from-zinc-50/50 to-zinc-100/80 shadow-lg',
				'dark:border-zinc-700 dark:bg-gradient-to-br dark:from-background/50 dark:to-background/80',
				className,
				isPopular && 'border-2 border-primary shadow-sm',
			)}
		>
			{/* Header */}
			<div className="flex flex-col items-start border-zinc-200 border-b pb-6 dark:border-zinc-700">
				<span className="mb-2 font-semibold text-2xl text-zinc-900 dark:text-zinc-50">
					{tier} {isPopular && <Badge className="ml-1">{t('Popular')}</Badge>}
				</span>
				<div className="mb-2 flex items-baseline gap-2 font-medium">
					{price ? (
						<>
							<span className="font-semibold text-4xl tabular-nums tracking-tight text-zinc-900 dark:text-zinc-50">
								{formatNumberWithSpace(price as number)}
							</span>
							<span className="font-mono font-medium text-xs text-zinc-500 uppercase tracking-wider dark:text-zinc-400">
								{currency || 'UZS'} {billingIntervalMap[billingInterval]}
							</span>
						</>
					) : (
						<span className="font-medium text-base text-zinc-500 dark:text-zinc-400">
							{t('Narx mavjud emas')}
						</span>
					)}
				</div>
				<span className="font-medium text-sm text-zinc-600 dark:text-zinc-400">
					{bestFor}
				</span>
			</div>

			{/* Limits List */}
			<div className="flex flex-col space-y-4 pt-6 pb-4">
				{limits?.map((limit, index) => (
					<Benefit key={index} {...limit} />
				))}
			</div>

			{/* Benefits List */}
			<div className="flex flex-grow flex-col space-y-4 pb-6">
				{benefits?.map((benefit, index) => (
					<Benefit key={index} {...benefit} />
				))}
			</div>

			{/* CTA Button */}
			<Link
				className={cn(
					buttonVariants({ variant: 'default' }),
					disabled && 'cursor-not-allowed opacity-50',
				)}
				href={disabled ? '#' : '/book-demo'}
				aria-disabled={disabled}
			>
				{CTA}
			</Link>
		</Card>
	);
};
