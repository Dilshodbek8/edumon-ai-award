import {
	type FinancialStatusEnum,
	GroupOfStudentEnum,
} from '@esm-front/shared/enum';
import { StudentStatusInGroup } from '@esm-front/shared';
import type { FC, HTMLAttributes } from 'react';
import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import { Badge } from '../badge';

const BASE_BADGE_STYLES =
	'gap-1 rounded-full border px-3 py-0.5 text-sm font-normal focus:ring-0 focus:ring-offset-0';

interface GroupOfStudentBadgeProps extends HTMLAttributes<HTMLSpanElement> {
	status: GroupOfStudentEnum | StudentStatusInGroup;
}

export const GroupOfStudentBadge: FC<GroupOfStudentBadgeProps> = memo(
	({ status, className, ...rest }) => {
		const { t } = useTranslation();

		const badgeResource = [
			{
				status: GroupOfStudentEnum.ACTIVE,
				badge:
					'bg-green-100 border-green-200 text-green-700 dark:bg-green-900 dark:border-green-800 dark:text-green-300',
				text: t('Faol'),
			},
			{
				status: GroupOfStudentEnum.CLOSED,
				badge:
					'bg-red-100 border-red-200 text-red-700 dark:bg-red-900 dark:border-red-800 dark:text-red-300',
				text: t('Yopilgan'),
			},
			{
				status: GroupOfStudentEnum.PENDING,
				badge:
					'bg-yellow-100 border-yellow-300 text-yellow-700 dark:bg-yellow-900 dark:border-yellow-800 dark:text-yellow-300',
				text: t('Kutilmoqda'),
			},
			{
				status: GroupOfStudentEnum.FINISHED,
				badge:
					'bg-blue-100 border-blue-200 text-blue-700 dark:bg-blue-900 dark:border-blue-800 dark:text-blue-300',
				text: t('Tugatilgan'),
			},
			{
				status: GroupOfStudentEnum.IN_TRIAL_LESSON,
				badge:
					'bg-orange-100 border-orange-200 text-orange-700 dark:bg-orange-900 dark:border-orange-800 dark:text-orange-300',
				text: t('Sinov darsida'),
			},
			{
				status: GroupOfStudentEnum.NOT_ACTIVE,
				badge:
					'bg-gray-100 border-gray-200 text-gray-700 dark:bg-gray-900 dark:border-gray-800 dark:text-gray-300',
				text: t('Faol emas'),
			},
			{
				status: GroupOfStudentEnum.FREEZED,
				badge:
					'bg-gray-100 border-gray-200 text-gray-700 dark:bg-gray-900 dark:border-gray-800 dark:text-gray-300',
				text: t('Muzatilgan'),
			},
			{
				status: GroupOfStudentEnum.WITHOUT_GROUP,
				badge:
					'bg-gray-100 border-gray-200 text-gray-700 dark:bg-gray-900 dark:border-gray-800 dark:text-gray-300',
				text: t('Guruhlar mavjud emas'),
			},
			{
				status: GroupOfStudentEnum.LEFT_AFTER_TRIAL,
				badge:
					'bg-red-100 border-red-200 text-red-700 dark:bg-red-900 dark:border-red-800 dark:text-red-300',
				text: t('Sinov darsidan keyin ketgan'),
			},
			{
				status: GroupOfStudentEnum.LEFT_ACTIVE_COURSE,
				badge:
					'bg-red-100 border-red-200 text-red-700 dark:bg-red-900 dark:border-red-800 dark:text-red-300',
				text: t('Faol kursdan ketgan'),
			},
			{
				status: StudentStatusInGroup.COMPLETED,
				badge:
					'bg-blue-100 border-blue-200 text-blue-700 dark:bg-blue-900 dark:border-blue-800 dark:text-blue-300',
				text: t('Tugatgan'),
			},
		];

		const findBadge = badgeResource.find((item) => item.status === status);

		if (!findBadge) {
			return null;
		}

		return (
			<Badge
				className={cn(BASE_BADGE_STYLES, findBadge.badge, className)}
				{...rest}
			>
				{findBadge.text}
			</Badge>
		);
	},
);

GroupOfStudentBadge.displayName = 'GroupOfStudentBadge';

interface FinancialSituationBadgeProps extends HTMLAttributes<HTMLSpanElement> {
	financial_status_in_group: FinancialStatusEnum;
}

export const FinancialSituationBadge: FC<FinancialSituationBadgeProps> = memo(
	({ financial_status_in_group, className, ...props }) => {
		const { t } = useTranslation();

		const map_financial_situation = {
			NO_DEBT: {
				label: t('Qarzi yoq'),
				badge:
					'bg-green-100 border-green-200 text-green-700 dark:bg-green-900 dark:border-green-800 dark:text-green-300',
			},
			WITH_DEBT: {
				label: t('Qarzdor'),
				badge:
					'bg-red-100 border-red-200 text-red-700 dark:bg-red-900 dark:border-red-800 dark:text-red-300',
			},
			POSITIVE_BALANCE: {
				label: t('Haqdor'),
				badge:
					'bg-yellow-100 border-yellow-300 text-yellow-700 dark:bg-yellow-900 dark:border-yellow-800 dark:text-yellow-300',
			},
			WITH_DISCOUNT: {
				label: t('Chegirmasi bor'),
				badge:
					'bg-blue-500 bg-opacity-80 border-blue-500 text-blue-500 dark:bg-blue-700 dark:border-blue-700 dark:text-blue-300',
			},
		};

		const currentStatus =
			map_financial_situation[
				financial_status_in_group as keyof typeof map_financial_situation
			];

		if (!currentStatus) {
			return null;
		}

		return (
			<Badge
				className={cn(BASE_BADGE_STYLES, currentStatus.badge, className)}
				{...props}
			>
				{currentStatus.label}
			</Badge>
		);
	},
);

FinancialSituationBadge.displayName = 'FinancialSituationBadge';
