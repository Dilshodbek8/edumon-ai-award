import { parseAsString, useQueryState } from 'nuqs';
import {
	Button,
	FormControl,
	FormField,
	FormItem,
	FormMessage,
	type OptionType,
	ReactSelect,
} from '@esm-front/shared-ui';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

interface AddOnsRefinerProps {
	readonly resetFilter: () => void;
	readonly planUsageTypeOptions: OptionType[];
	readonly isLoadingPlanUsageTypes: boolean;
	readonly currencyOptions: OptionType[];
	readonly isLoadingCurrency: boolean;
}

export default function AddOnsRefiner({
	resetFilter,
	planUsageTypeOptions,
	isLoadingPlanUsageTypes,
	currencyOptions,
	isLoadingCurrency,
}: AddOnsRefinerProps) {
	const { control } = useFormContext();
	const { t } = useTranslation();
	const [, setPlanUsageTypesRefiner] = useQueryState('planUsageTypesRefiner', parseAsString);
	const [, setCurrencyRefiner] = useQueryState('currencyRefiner', parseAsString);
	return (
		<div className="flex items-center gap-2">
			<FormField
				control={control}
				name="planUsageTypesRefiner"
				render={({ field }) => (
					<FormItem className="w-full">
						<FormControl>
							<ReactSelect
								placeholder={t('Xizmat turi tanlang')}
								value={field.value}
								onChange={(value) => {
									if (!value) {
										setPlanUsageTypesRefiner(null);
										field.onChange(undefined);
										return;
									}
									field.onChange(value);
									setPlanUsageTypesRefiner(value as string);
								}}
								className="lg:min-w-48 min-w-full"
								options={planUsageTypeOptions}
								isLoading={isLoadingPlanUsageTypes}
								isClearable
								isSearchable
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>

			<FormField
				control={control}
				name="currencyIdentifier"
				render={({ field }) => (
					<FormItem className="w-full">
						<FormControl>
							<ReactSelect
								placeholder={t('Valyuta tanlang')}
								value={field.value}
								onChange={(value) => {
									if (!value) {
										setCurrencyRefiner(null);
										field.onChange(undefined);
										return;
									}
									field.onChange(value);
									setCurrencyRefiner(value as string);
								}}
								className="lg:min-w-48 min-w-full"
								options={currencyOptions}
								isLoading={isLoadingCurrency}
								isClearable
								isSearchable
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>

			<Button variant="secondary" onClick={resetFilter}>
				{t('Tozalash')}
			</Button>
		</div>
	);
}
