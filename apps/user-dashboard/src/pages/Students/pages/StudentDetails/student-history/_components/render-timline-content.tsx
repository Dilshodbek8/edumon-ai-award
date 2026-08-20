import { useLocale } from '@esm-front/shared/hooks';
import {
	Badge,
	Card,
	EllipsesText,
	FinancialSituationBadge,
	GroupOfStudentBadge,
} from '@esm-front/shared-ui';
import type {
	FinancialStatusEnum,
	GroupOfStudentEnum,
} from '@esm-front/shared/enum';
import type { StudentGroupHistoryType } from '@esm-front/shared/types';
import { formatCurrency } from '@esm-front/shared/utils';
import {
	Activity,
	BadgeSwissFranc,
	CalendarDays,
	CreditCard,
	MinusIcon,
	UserPlus,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

export function RenderTimelineContent({
	item,
}: {
	item: StudentGroupHistoryType;
}) {
	const { t } = useTranslation();
	const { currentLocalDateStringLang } = useLocale();
	const changeType = {
		STUDENT_ADDED: t("Talaba qo'shildi"),
		STUDENT_LEFT: t('Talaba guruhni tark etdi'),
		FREEZED: t('Muzlatildi'),
		UNFREEZED: t('Faollashtirildi'),
		GROUP_CHANGED: t("Guruh o'zgardi"),
		STATUS_CHANGED: t("Talaba holati o'zgardi"),
		FINISHED_GROUP: t('Guruhni tamomladi'),
		GROUP_CLOSED: t('Guruh yopildi'),
	};

	return (
		<Card className="h-max whitespace-nowrap p-2 md:w-max relative">
			<Badge
				variant="outline"
				className="text-xs bg-gray-100 px-2 py-1 rounded-full absolute -top-3 right-0 dark:bg-background border font-normal"
			>
				{changeType[item?.change_type as keyof typeof changeType]}
			</Badge>
			<ul className="grid w-full gap-4 md:grid-cols-2">
				<TimelineItem
					icon={<CalendarDays className="h-5 w-5" />}
					label={t('Guruhi')}
					value={
						<EllipsesText
							className="truncate md:max-w-40"
							side="bottom"
							align="center"
							name={item.group?.name}
						/>
					}
				/>
				<TimelineItem
					icon={<CalendarDays className="h-5 w-5" />}
					label={t('Yangi guruhi')}
					value={
						item.new_group ? (
							<EllipsesText
								className="truncate md:max-w-40"
								side="bottom"
								align="center"
								name={item.new_group?.name}
							/>
						) : (
							<MinusIcon className="h-4 w-4" />
						)
					}
				/>
				<TimelineItem
					icon={<Activity className="h-5 w-5" />}
					label={t('Holati')}
					value={
						<GroupOfStudentBadge
							status={item.status_in_group as GroupOfStudentEnum}
						/>
					}
				/>

				<TimelineItem
					icon={<BadgeSwissFranc className="h-5 w-5" />}
					label={t('Moliyaviy holati')}
					value={
						<FinancialSituationBadge
							financial_status_in_group={
								item.financial_status_in_group as FinancialStatusEnum
							}
						/>
					}
				/>

				<TimelineItem
					icon={<CreditCard className="h-5 w-5" />}
					label={t('Balans')}
					value={formatCurrency(item.balance, currentLocalDateStringLang, 'UZS', 0)}
				/>

				<TimelineItem
					icon={<UserPlus className="h-5 w-5" />}
					label={t("Tomonidan guruhga qo'shilgan")}
					value={`${item.created_by?.first_name} ${item.created_by?.last_name}`}
				/>
			</ul>
			<p className="mt-4 space-y-5 font-medium text-gray-500 text-sm italic dark:text-gray-300">
				{item.description}
			</p>
		</Card>
	);
}

function TimelineItem({
	icon,
	label,
	value,
}: {
	icon: ReactNode;
	label: string;
	value: ReactNode;
}) {
	return (
		<li className="flex items-center gap-2 text-sm">
			<div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border-primary/10 bg-primary/10 text-primary dark:border">
				{icon}
			</div>
			<div className="flex flex-col gap-1">
				<span className="text-muted-foreground">{label}</span>
				<span className="font-normal">{value}</span>
			</div>
		</li>
	);
}
