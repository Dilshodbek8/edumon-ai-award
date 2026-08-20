import { useLocale } from '@esm-front/shared/hooks';
import {
	Balance,
	Button,
	Card,
	CardContent,
	CardDescription,
	EllipsesText,
	FinancialSituationBadge,
	GroupOfStudentBadge,
} from '@esm-front/shared-ui';
import type { StudentOfGroup } from '@esm-front/shared/types';
import { formatCurrency, formatDateLocal } from '@esm-front/shared/utils';
import { Users2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SeeDetailsTrigger } from './see-details-trigger';

interface StudentGroupCardProps {
	item: StudentOfGroup;
}
export function StudentGroupCard({ item }: StudentGroupCardProps) {
	const { t } = useTranslation();
	const { currentLocalDateStringLang } = useLocale();

	return (
		<Card className="bg-gray-50 dark:bg-background">
			<CardContent className="max-h-64 rounded-lg border bg-background p-4">
				<div className="flex gap-4">
					<div>
						<Button variant="outline" size="icon" className="size-14 rounded-full">
							<Users2 className="text-primary" />
						</Button>
					</div>
					<div>
						<EllipsesText
							side="bottom"
							align="center"
							name={item?.name}
							className="inline-block max-w-52 text-foreground"
						/>
						<CardDescription className="text-sm">
							{formatDateLocal(item?.started_at)}
						</CardDescription>
					</div>
				</div>
				<div>
					<div className="flex items-center justify-between py-2 pl-2">
						<p className="font-medium text-foreground text-xl">
							{formatCurrency(item?.course_cost, currentLocalDateStringLang, 'UZS', 0)}
						</p>

						<GroupOfStudentBadge status={item?.student_info?.status_in_group} />
					</div>
					<div className="flex flex-col border-t w-full justify-between gap-2 px-0 py-2">
						<div className="flex justify-between w-full">
							<p className="text-base font-normal">{t('Moliyaviy xolati')}</p>
							<FinancialSituationBadge
								financial_status_in_group={
									item?.student_info?.financial_status_in_group
								}
							/>
						</div>
						<div className="flex justify-between w-full">
							<p className="text-base font-normal">{t('Guruh holati')}</p>
							<GroupOfStudentBadge status={item?.student_info?.status_in_group} />
						</div>
						<div className="flex justify-between w-full">
							<p className="text-base font-normal">{t('Hisobi')}</p>
							<Balance amount={item?.student_info?.balance} className="text-sm" />
						</div>
					</div>
				</div>
			</CardContent>
			<SeeDetailsTrigger item={item} />
		</Card>
	);
}
