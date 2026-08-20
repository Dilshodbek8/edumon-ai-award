import type { CurrencyEnums } from '@esm-front/shared/enum';
import { formatCurrency } from '@esm-front/shared';
import type { FC, HTMLAttributes } from 'react';
import { memo } from 'react';
import { cn } from '../../lib/utils';

interface BalanceProps
	extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
	amount: number | null | undefined;
	currency?: CurrencyEnums | string;
	locale?: string;
	fractionDigits?: number;
}

export const Balance: FC<BalanceProps> = memo(
	({
		amount,
		currency = 'UZS',
		locale = 'uz-UZ',
		fractionDigits,
		className,
		...rest
	}) => {
		const value = amount ?? 0;

		return (
			<span
				className={cn(
					'font-bold',
					{
						'text-green-700 dark:text-green-400': value > 0,
						'text-red-600 dark:text-red-400': value < 0,
						'text-muted-foreground': value === 0,
					},
					className,
				)}
				{...rest}
			>
				{formatCurrency(value, locale, currency, fractionDigits)}
			</span>
		);
	},
);

Balance.displayName = 'Balance';
