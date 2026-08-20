import {
	FlexibleDateRangePicker,
	FormControl,
	FormField,
	FormItem,
} from '@esm-front/shared-ui';
import type { FC } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { EntHistorySchemaType } from '../_schema/ent-history-schema';

interface Props {
	total: number;
}

const EntHistorHeader: FC<Props> = ({ total }) => {
	const { t } = useTranslation();
	const { control } = useFormContext<EntHistorySchemaType>();

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-2 md:flex-nowrap">
			<div className="flex responsive-xs:flex-col responsive-xs:items-start items-center gap-2">
				<h1 className="font-medium lg:text-lg text-base">
					{t("Mijoz tarixi ro'yhati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('mijoz tarixi')}` : `${t('Mavjud emas')}`}
				</span>
			</div>
			<form className="flex flex-wrap gap-3">
				<FormField
					name="date"
					control={control}
					render={({ field }) => (
						<FormItem>
							<FormControl>
								<FlexibleDateRangePicker
									range={{
										from: field.value?.from_date!,
										to: field.value?.to_date!,
									}}
									onChange={(values) => {
										field.onChange({
											from_date: values.from,
											to_date: values.to,
										});
									}}
								/>
							</FormControl>
						</FormItem>
					)}
				/>
			</form>
		</header>
	);
};

export default EntHistorHeader;
