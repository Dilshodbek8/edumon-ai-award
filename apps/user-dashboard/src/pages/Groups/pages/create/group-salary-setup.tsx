import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FormNumberInput,
	RadioGroup,
	RadioGroupItem,
	ReactSelect,
} from '@esm-front/shared-ui';
import { useMemo } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
	SalaryTypeEnum,
	HourlyCalculationMethodEnum,
} from '../../enums/salary-enum';
import type { GroupFormSchemaType } from '../../schema';

export function GroupSalarySetup() {
	const { control } = useFormContext<GroupFormSchemaType>();
	const fields = useWatch<GroupFormSchemaType>();
	const { t } = useTranslation();

	const hourlyCalculationMethodOptions = useMemo(
		() => [
			{
				label: t("Dars soatlariga ko'ra"),
				value: HourlyCalculationMethodEnum.BY_TEACHING_HOURS,
			},
			{
				label: t("Davomat soatlariga ko'ra"),
				value: HourlyCalculationMethodEnum.BY_ATTENDANCE_HOURS,
			},
		],
		[t],
	);

	return (
		<div className="space-y-4">
			<FormField
				control={control}
				name="salary_type"
				render={({ field }) => (
					<FormItem className="space-y-3 rounded-md border bg-violet-50 p-3 dark:bg-violet-600/40">
						<FormLabel htmlFor="salary_type">
							{t("O'qituvchining oylik maoshi (ushbu guruh uchun)")}
						</FormLabel>
						<FormControl>
							<RadioGroup
								onValueChange={field.onChange}
								value={field.value as string}
								className="flex flex-col space-y-1"
							>
								<FormItem className="flex items-center space-x-3 space-y-1">
									<FormControl>
										<RadioGroupItem
											value={SalaryTypeEnum.FIXED_SALARY}
											id="fixed-salary"
										/>
									</FormControl>
									<FormLabel className="font-normal" htmlFor="fixed-salary">
										{t("Qat'iy maosh (so'mda)")}
									</FormLabel>
								</FormItem>
								<FormItem className="flex items-center space-x-3 space-y-1">
									<FormControl>
										<RadioGroupItem
											value={SalaryTypeEnum.PERCENTAGE_FROM_STUDENT}
											id="percentage-from-student-payment"
										/>
									</FormControl>
									<FormLabel
										className="font-normal"
										htmlFor="percentage-from-student-payment"
									>
										{t("Foiz ko'rinishida (talaba to'lovlari bo'yicha)")}
									</FormLabel>
								</FormItem>
								<FormItem className="flex items-center space-x-3 space-y-1">
									<FormControl>
										<RadioGroupItem
											value={SalaryTypeEnum.FIXED_PER_STUDENT_MONTHLY}
											id="fixed-for-each-student-monthly"
										/>
									</FormControl>
									<FormLabel
										className="font-normal"
										htmlFor="fixed-for-each-student-monthly"
									>
										{t("Qat'iy maosh (so'mda) talaba to'lovidan")}
									</FormLabel>
								</FormItem>
								<FormItem className="flex items-center space-x-3 space-y-1">
									<FormControl>
										<RadioGroupItem value={SalaryTypeEnum.HOURLY_RATE} id="hourly-rate" />
									</FormControl>
									<FormLabel className="font-normal" htmlFor="hourly-rate">
										{t("Soatlik tarif bo'yicha")}
									</FormLabel>
								</FormItem>
							</RadioGroup>
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>
			{fields.salary_type === SalaryTypeEnum.FIXED_PER_STUDENT_MONTHLY && (
				<FormNumberInput
					control={control}
					thousandSeparator=" "
					name="salary_for_each_student_monthly"
					suffix={t("so'm")}
					min={0}
					placeholder={t("O'qituvchining oylik maoshi (talaba to'lovidan)")}
				/>
			)}

			{fields.salary_type === SalaryTypeEnum.FIXED_SALARY && (
				<FormNumberInput
					control={control}
					thousandSeparator=" "
					name="fixed_salary"
					suffix={t("so'm")}
					min={0}
					placeholder={t("O'qituvchining oylik maoshi (so'mda)")}
				/>
			)}

			{fields.salary_type === SalaryTypeEnum.PERCENTAGE_FROM_STUDENT && (
				<FormNumberInput
					control={control}
					name="salary_percentage"
					suffix={'%'}
					max={100}
					min={0}
					placeholder={t("O'qituvchining oylik maoshi (foiz ko'rinishida)")}
				/>
			)}

			{fields.salary_type === SalaryTypeEnum.HOURLY_RATE && (
				<div className="grid grid-cols-2 gap-4">
					<FormField
						control={control}
						name="hourly_calculation_method"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t('Hisoblash usuli')}</FormLabel>
								<FormControl>
									<ReactSelect
										onChange={field.onChange}
										value={field.value as string}
										isClearable={true}
										isSearchable={false}
										options={hourlyCalculationMethodOptions}
										placeholder={t('Hisoblash usulini tanlang')}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						control={control}
						name="hourly_rate"
						render={() => (
							<FormItem>
								<FormLabel>{t("Bir soat uchun to'lov miqdori")}</FormLabel>
								<FormControl>
									<FormNumberInput
										control={control}
										thousandSeparator=" "
										name="hourly_rate"
										suffix={t("so'm")}
										min={0}
										placeholder={t("Bir soat uchun to'lov miqdorini kiriting")}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			)}
		</div>
	);
}
