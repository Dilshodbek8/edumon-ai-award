import { useLocale } from '@esm-front/shared/hooks';
import { Badge } from '@esm-front/shared-ui';
import type { GroupTeacher } from '@esm-front/shared/types';
import { formatCurrency } from '@esm-front/shared/utils';
import { useTranslation } from 'react-i18next';

interface Props {
	group: GroupTeacher;
}

type SalaryConfig = {
	condition: boolean;
	badgeText: string;
	amount: number | undefined;
	badgeClassName?: string;
};

export function StaffSalaryCheck({ group }: Props) {
	const { t } = useTranslation();
	const { currentLocalDateStringLang } = useLocale();

	const salaryConfigs: SalaryConfig[] = [
		{
			condition: group?.salary_calculation_type === 'FIXED_SALARY',
			badgeText: t("Qat'iy maosh"),
			amount: group?.fixed_salary,
		},
		{
			condition: group?.salary_calculation_type === 'FIXED_PER_STUDENT_MONTHLY',
			badgeText: t('Har bir talaba uchun oylik belgilanadi'),
			amount: group?.salary_for_each_student_monthly,
			badgeClassName: 'text-xs font-normal',
		},
		{
			condition: group?.salary_calculation_type === 'PERCENTAGE_FROM_STUDENT',
			badgeText: t("Qat'iy talaba to'lovidan"),
			amount: group?.salary_percentage,
		},
		{
			condition: group?.salary_calculation_type === 'HOURLY_RATE',
			badgeText: t("Soatlik tarif bo'yicha"),
			amount: group?.hourly_rate,
		},
	];

	const activeConfig = salaryConfigs.find((config) => config.condition);

	if (!activeConfig) return null;

	return (
		<li className="my-2 flex items-center justify-between">
			<span className="flex items-center gap-2 lg:text-base text-sm text-gray-600 dark:text-foreground">
				{t('Maosh turi')}
				<Badge className={activeConfig.badgeClassName}>
					{activeConfig.badgeText}
				</Badge>
			</span>
			<span className="font-normal lg:text-base text-sm">
				{formatCurrency(activeConfig.amount!, currentLocalDateStringLang, 'UZS', 0)}
			</span>
		</li>
	);
}
