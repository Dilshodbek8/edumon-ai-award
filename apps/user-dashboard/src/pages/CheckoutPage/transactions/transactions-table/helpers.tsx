import { TransactionsTypeEnum } from '@esm-front/shared/enum';
import type { Transactions } from '@esm-front/shared/types';
import {
	ArrowLeftRightIcon,
	type LucideIcon,
	TrendingDownIcon,
	TrendingUpIcon,
} from 'lucide-react';

export interface DirectionVisual {
	Icon: LucideIcon;
	tone: 'positive' | 'negative' | 'neutral';
	iconClass: string;
	amountClass: string;
	bgClass: string;
	labelKey: string;
}

const POSITIVE: DirectionVisual = {
	Icon: TrendingUpIcon,
	tone: 'positive',
	iconClass: 'text-green-600',
	amountClass: 'text-green-600 font-semibold tabular-nums',
	bgClass: 'bg-green-500/10 ring-green-500/30',
	labelKey: 'Kirim',
};

const NEGATIVE: DirectionVisual = {
	Icon: TrendingDownIcon,
	tone: 'negative',
	iconClass: 'text-red-600',
	amountClass: 'text-red-600 font-semibold tabular-nums',
	bgClass: 'bg-red-500/10 ring-red-500/30',
	labelKey: 'Chiqim',
};

const NEUTRAL: DirectionVisual = {
	Icon: ArrowLeftRightIcon,
	tone: 'neutral',
	iconClass: 'text-orange-600',
	amountClass: 'text-orange-600 font-semibold tabular-nums',
	bgClass: 'bg-orange-500/10 ring-orange-500/30',
	labelKey: "Ko'chirish",
};

const DIRECTION_MAP: Record<string, DirectionVisual> = {
	[TransactionsTypeEnum.INCOME]: POSITIVE,
	[TransactionsTypeEnum.OUTCOME]: NEGATIVE,
	[TransactionsTypeEnum.TRANSFER]: NEUTRAL,
	[TransactionsTypeEnum.PENALTY]: NEUTRAL,
};

export const getDirection = (transaction: Transactions): DirectionVisual =>
	DIRECTION_MAP[transaction?.transaction_category?.type as string] ?? POSITIVE;

export const getSubject = (transaction: Transactions): string | null => {
	if (transaction?.student) {
		return `${transaction.student.first_name ?? ''} ${transaction.student.last_name ?? ''}`.trim();
	}
	if (transaction?.staff) {
		return `${transaction.staff.first_name ?? ''} ${transaction.staff.last_name ?? ''}`.trim();
	}
	if (transaction?.group) {
		return transaction.group.name ?? null;
	}
	return null;
};

export const getCreatedBy = (transaction: Transactions): string | null => {
	if (!transaction?.createdBy) return null;
	const { first_name, last_name } = transaction.createdBy;
	return `${first_name ?? ''} ${last_name ?? ''}`.trim() || null;
};
