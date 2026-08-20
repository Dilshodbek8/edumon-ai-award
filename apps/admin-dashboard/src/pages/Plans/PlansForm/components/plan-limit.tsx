import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { usePlanUsageTypeControllerFindAll } from '@esm-front/shared';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FormNumberInput,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { TPlanUsageType } from '@esm-front/shared/types';
import type { FC } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { CreatePlanSchemaType } from '../schema';

interface Props {
	readonly index: number;
}

export const PlanLimit: FC<Props> = ({ index }) => {
	const { t } = useTranslation();
	const { control } = useFormContext<CreatePlanSchemaType>();

	const { data: planUsageTypes, isLoading: planUsageTypesLoading } =
		usePlanUsageTypeControllerFindAll<Array<TPlanUsageType>>();

	const planUsageTypeOptions = useCreateSelectOptions(planUsageTypes, {
		labelKey: 'description_uz',
		valueKey: 'id',
	});

	return (
		<div className="grid w-full items-center gap-4 md:grid-cols-2">
			<FormNumberInput
				control={control}
				name={`limits.${index}.limit`}
				label={t('Cheklov')}
				placeholder={t('Cheklovni kiriting')}
				isRequired
			/>

			<FormField
				control={control}
				name={`limits.${index}.plan_usage_type_id`}
				render={({ field }) => (
					<FormItem className="w-full space-y-1">
						<FormLabel isRequired>{t('Tarifdan foydalanish shakli')}</FormLabel>
						<FormControl>
							<ReactSelect
								{...field}
								isClearable
								isSearchable={false}
								placeholder={t('Tarif foydalanish turini tanlang')}
								options={planUsageTypeOptions}
								isLoading={planUsageTypesLoading}
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>
		</div>
	);
};
