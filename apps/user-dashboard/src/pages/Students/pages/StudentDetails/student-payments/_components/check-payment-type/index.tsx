import { cn } from '@esm-front/shared-ui';
import { TransactionsTypeEnum } from '@esm-front/shared/enum';
import type { TransactionsCategory } from '@esm-front/shared/types';
import { ArrowDown01, ArrowDownIcon, ArrowUpIcon } from 'lucide-react';

export const CheckTransactionCategory = ({
	transaction_category,
	amount,
}: {
	transaction_category: TransactionsCategory;
	amount: string;
}) => {
	const iconMap = {
		[TransactionsTypeEnum.INCOME]: {
			Icon: ArrowDownIcon,
			color: 'text-green-500',
		},
		[TransactionsTypeEnum.OUTCOME]: {
			Icon: ArrowUpIcon,
			color: 'text-red-500',
		},
		[TransactionsTypeEnum.TRANSFER]: {
			Icon: ArrowDown01,
			color: 'text-orange-500',
		},
	};

	const { Icon, color } =
		iconMap[transaction_category.type as keyof typeof iconMap] ||
		iconMap[TransactionsTypeEnum.INCOME];

	return (
		<div className={cn('flex items-start justify-start gap-2', color)}>
			<Icon className={`h-5 w-5 ${color}`} />
			{amount}
		</div>
	);
};
