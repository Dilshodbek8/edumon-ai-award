import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import { useProductControllerGetResource } from '@esm-front/shared';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { ProductType } from '@esm-front/shared/types';
import { useEffect, type FC } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../../../../store/useUserDataStore';
import type { RequestsFormSchema } from '../../../schema';

interface ProductSelectFieldProps {
	open: boolean;
}

export const ProductSelectField: FC<ProductSelectFieldProps> = ({ open }) => {
	const [, setProductId] = useQueryState('product_id', parseAsString);

	const { control } = useFormContext<RequestsFormSchema>();
	const { userData } = useUserStore();
	const { t } = useTranslation();

	const {
		mutateAsync: fetchProducts,
		data,
		isPending,
	} = useProductControllerGetResource<APIResponse<ProductType>>();
	const products = data as unknown as APIResponse<ProductType>;

	useEffect(() => {
		if (userData?.active_branch_id && open) {
			fetchProducts({
				data: {
					branch_ids: [userData?.active_branch_id as string],
				},
			});
		}
	}, [fetchProducts, userData?.active_branch_id, open]);

	const options = useCreateSelectOptions(products?.data, {
		labelKey: 'title',
		valueKey: 'id',
	});

	return (
		<FormField
			control={control}
			name="product_id"
			render={({ field }) => (
				<FormItem className="w-full space-y-1">
					<FormLabel>{t('Mahsulot')}</FormLabel>
					<FormControl>
						<ReactSelect
							options={options}
							value={field.value}
							placeholder={t('Mahsulotni tanlang')}
							isClearable={true}
							isLoading={isPending}
							onChange={(values) => {
								// Set Query
								setProductId(values as string);
								field.onChange(values);
								if (!values) {
									setProductId(null);
								}
							}}
							isSearchable={true}
						/>
					</FormControl>
					<FormMessage />
				</FormItem>
			)}
		/>
	);
};
