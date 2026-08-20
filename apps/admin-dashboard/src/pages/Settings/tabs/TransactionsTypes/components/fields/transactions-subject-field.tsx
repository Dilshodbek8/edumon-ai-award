import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	RadioGroup,
	RadioGroupItem,
} from '@esm-front/shared-ui';
import { Briefcase, Ellipsis, GraduationCap } from 'lucide-react';
import type { Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

const SUBJECT_OPTIONS = [
	{ value: 'STUDENT', labelKey: 'Talaba', Icon: GraduationCap },
	{ value: 'STAFF', labelKey: 'Xodim', Icon: Briefcase },
	{ value: 'OTHER', labelKey: 'Boshqa', Icon: Ellipsis },
] as const;

export function TransactionsSubjectField({
	control,
}: {
	control: Control<any>;
}) {
	const { t } = useTranslation();

	return (
		<div className="mt-4">
			<FormField
				control={control}
				name="transaction_subject"
				render={({ field }) => (
					<FormItem>
						<FormLabel
							isRequired
							hint={t(
								"Tranzaksiya turi kimga tegishli ekanini belgilaydi: Talaba — talaba to'lovlari, Xodim — xodimlarga oid to'lovlar (masalan, oylik), Boshqa — ijara, kommunal kabi boshqa kirim-chiqimlar.",
							)}
						>
							{t('Tranzaksiya obyekti')}
						</FormLabel>
						<FormControl>
							<RadioGroup
								onValueChange={field.onChange}
								defaultValue={field.value}
								value={field.value}
								className="mt-2 grid grid-cols-3 gap-2"
							>
								{SUBJECT_OPTIONS.map(({ value, labelKey, Icon }) => (
									<FormItem key={value}>
										<FormControl>
											<RadioGroupItem value={value} className="peer sr-only" />
										</FormControl>
										<FormLabel className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-input bg-background p-3 font-normal text-muted-foreground text-sm transition-colors hover:bg-accent hover:text-accent-foreground peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-ring/70 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 peer-data-[state=checked]:font-medium peer-data-[state=checked]:text-primary">
											<Icon className="size-5" />
											{t(labelKey)}
										</FormLabel>
									</FormItem>
								))}
							</RadioGroup>
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>
		</div>
	);
}
