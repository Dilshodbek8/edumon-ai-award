import { parseAsString, useQueryState } from 'nuqs';
import {
	FormControl,
	FormField,
	FormItem,
	FormMessage,
	RangePickerWithPresets,
} from '@esm-front/shared-ui';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { StudentPaymentSchema } from '../schema';

export const StudentPaymentHeader = ({ total }: { total: number }) => {
	const { t } = useTranslation();

	const { control } = useFormContext<StudentPaymentSchema>();

	const [, setFromDate] = useQueryState('from_date', parseAsString);
	const [, setToDate] = useQueryState('to_date', parseAsString);

	return (
		<header
			className={
				'my-2 flex flex-col gap-4 rounded-md border p-4 md:flex-row md:items-center md:justify-between'
			}
		>
			<div className={'flex gap-2 md:flex-row md:items-center md:gap-4'}>
				<h1 className="font-medium lg:text-lg text-base">
					{t("To'lovlar ro'yhati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t("to'lov")}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<FormField
				control={control}
				name="date"
				render={({ field: { value, onChange } }) => (
					<FormItem className="space-y-1">
						<FormControl>
							<RangePickerWithPresets
								initialDateFrom={value?.from}
								initialDateTo={value?.to}
								removeRangeOnQuery={true}
								onUpdate={(currentState) => {
									if (!currentState?.range?.to) return;
									setFromDate(currentState.range?.from?.toISOString() || null);
									setToDate(currentState.range?.to?.toISOString() || null);
									onChange(currentState);
								}}
								resetToDefaultRange={true}
								align="center"
								popoverPlacement="bottom"
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>
		</header>
	);
};
