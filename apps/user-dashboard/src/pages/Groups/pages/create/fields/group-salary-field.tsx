import { FormNumberInput } from '@esm-front/shared-ui';
import { type FieldValues, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

interface SalaryFieldProps {
	typeOfSalary:
		| 'fixed_salary'
		| 'salary_percentage'
		| 'salary_for_each_student_monthly';
}

export function SalaryField({ typeOfSalary }: SalaryFieldProps) {
	const { t } = useTranslation();
	const { control } = useFormContext<FieldValues>();

	const fieldConfig = {
		fixed_salary: {
			name: 'fixed_salary',
			placeholder: t("Qat'iy maoshni kiriting"),
			suffix: t("so'm"),
		},
		salary_percentage: {
			name: 'salary_percentage',
			placeholder: t('Maoshni % koefitsientini kiriting'),
			suffix: '%',
		},
		salary_for_each_student_monthly: {
			name: 'salary_for_each_student_monthly',
			placeholder: t("O'quvchi bo'limi uchun maqbul maoshni kiriting"),
			suffix: t("so'm"),
		},
	}[typeOfSalary];

	return (
		<FormNumberInput
			name={fieldConfig.name}
			control={control}
			placeholder={fieldConfig.placeholder}
			suffix={fieldConfig.suffix}
			isRequired
			thousandSeparator=" "
		/>
	);
}
