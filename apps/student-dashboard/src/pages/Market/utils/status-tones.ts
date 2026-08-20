import { ProductRequestStatusEnum } from '@esm-front/shared/enum';
import type { TFunction } from 'i18next';
import {
	CheckCircle2Icon,
	CircleSlashIcon,
	ClockIcon,
	PackageCheckIcon,
} from 'lucide-react';

export type StatusTone = {
	label: (t: TFunction) => string;
	description: (t: TFunction) => string;
	dotClass: string;
	ringClass: string;
	softBg: string;
	textClass: string;
	border: string;
	pulse?: boolean;
	icon: typeof ClockIcon;
};

export const STATUS_TONE: Record<ProductRequestStatusEnum, StatusTone> = {
	[ProductRequestStatusEnum.IN_PROCESS]: {
		label: (t) => t('Jarayonda'),
		description: (t) => t("So'rov ko'rib chiqilmoqda"),
		dotClass: 'bg-amber-500',
		ringClass: 'ring-amber-500/30',
		softBg: 'bg-amber-500/10',
		textClass: 'text-amber-700 dark:text-amber-400',
		border: 'border-amber-500/30',
		pulse: true,
		icon: ClockIcon,
	},
	[ProductRequestStatusEnum.ACCEPTED]: {
		label: (t) => t('Qabul qilingan'),
		description: (t) => t("So'rov qabul qilindi, mahsulotni kuting"),
		dotClass: 'bg-sky-500',
		ringClass: 'ring-sky-500/30',
		softBg: 'bg-sky-500/10',
		textClass: 'text-sky-700 dark:text-sky-400',
		border: 'border-sky-500/30',
		icon: CheckCircle2Icon,
	},
	[ProductRequestStatusEnum.DELIVERED]: {
		label: (t) => t('Yetkazib berildi'),
		description: (t) => t("Mahsulot sizga topshirildi — so'rov yakunlandi"),
		dotClass: 'bg-emerald-500',
		ringClass: 'ring-emerald-500/30',
		softBg: 'bg-emerald-500/10',
		textClass: 'text-emerald-700 dark:text-emerald-400',
		border: 'border-emerald-500/30',
		icon: PackageCheckIcon,
	},
	[ProductRequestStatusEnum.REJECTED]: {
		label: (t) => t('Rad etilgan'),
		description: (t) => t("So'rov rad etildi"),
		dotClass: 'bg-rose-500',
		ringClass: 'ring-rose-500/30',
		softBg: 'bg-rose-500/10',
		textClass: 'text-rose-700 dark:text-rose-400',
		border: 'border-rose-500/30',
		icon: CircleSlashIcon,
	},
};
