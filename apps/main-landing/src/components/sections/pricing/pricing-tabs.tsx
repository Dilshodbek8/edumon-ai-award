import { cn } from '@esm-front/shared-ui';
import { BillingInterval } from '@esm-front/shared';
import { motion } from 'framer-motion';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';

interface TabProps {
	text: BillingInterval;
	selected: boolean;
	setSelected: Dispatch<SetStateAction<BillingInterval>>;
	discount?: boolean;
}

export function PricingTab({
	text,
	selected,
	setSelected,
	discount = false,
}: TabProps) {
	const { t } = useTranslation();

	const billingIntervalMap: Record<string, string> = {
		[BillingInterval.MONTH]: t('Oylik'),
		[BillingInterval.YEAR]: t('Yillik'),
	};

	const isYearly = text === BillingInterval.YEAR;

	return (
		<button
			type="button"
			onClick={() => setSelected(text)}
			className={cn(
				'relative w-fit px-4 py-2 font-semibold text-sm capitalize',
				'text-foreground transition-colors',
				discount && 'flex items-center justify-center gap-2.5',
			)}
		>
			<span
				className={cn(
					'relative z-10 inline-flex items-center gap-2 transition-colors duration-200',
					selected
						? 'text-foreground'
						: 'text-muted-foreground hover:text-foreground/80',
				)}
			>
				{billingIntervalMap[text]}
				{isYearly && (
					<span
						className={cn(
							'rounded-full px-2 py-0.5 font-semibold text-[10px] uppercase tracking-wider',
							selected ? 'bg-brand text-brand-foreground' : 'bg-brand/15 text-brand',
						)}
					>
						{t('2 oy bepul')}
					</span>
				)}
			</span>
			{selected && (
				<motion.span
					layoutId="tab-background"
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{
						type: 'spring',
						stiffness: 500,
						damping: 30,
						mass: 1,
					}}
					className="absolute inset-0 z-0 rounded-full bg-background shadow-cm"
				/>
			)}
		</button>
	);
}
