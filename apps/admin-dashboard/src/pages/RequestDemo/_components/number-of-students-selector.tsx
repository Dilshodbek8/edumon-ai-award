import {
	cn,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@esm-front/shared-ui';
import { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { TRequestForDemoForm } from '../_schema';

export const NumberOfStudentsSelector = ({
	defaultFieldValue,
}: {
	defaultFieldValue?: string;
}) => {
	const { t } = useTranslation();
	const { control } = useFormContext<TRequestForDemoForm>();

	const [selected, setSelected] = useState<string | undefined>(
		defaultFieldValue,
	);

	const options = [
		{
			label: t('10 gacha'),
			value: '1',
		},
		{
			label: t('Kamroq'),
			value: '2-4',
		},
		{
			label: t('Oʻrta'),
			value: '5-15',
		},
		{
			label: t('Katta'),
			value: '16',
		},
	];

	return (
		<FormField
			name="number_of_students"
			control={control}
			render={({ field }) => (
				<FormItem className="w-full">
					<FormLabel>{t("O'quvchilar soni")}</FormLabel>
					<FormControl>
						<div className="mb-5 grid grid-cols-2 gap-4 md:grid-cols-4">
							{options.map((option) => (
								<button
									type="button"
									key={option.value}
									onClick={() => {
										field.onChange(option.value);
										setSelected(option.value);
									}}
									className={cn(
										'w-full rounded-2xl border-2 p-6 transition-all duration-200',
										'focus:outline-none focus:ring-2 focus:ring-primary/50',
										selected === option.value && 'border-primary bg-primary/10',
									)}
								>
									<div className="mb-2 font-medium text-lg">{option.label}</div>
									<div className="text-base text-gray-400">{option.value}</div>
								</button>
							))}
						</div>
					</FormControl>
					<FormDescription>
						{t("O'rtacha nechta o'quvchiga ta'lim berasiz")}
					</FormDescription>
					<FormMessage />
				</FormItem>
			)}
		/>
	);
};
