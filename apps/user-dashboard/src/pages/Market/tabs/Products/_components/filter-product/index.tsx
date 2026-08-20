import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { useOrganizationControllerGetAllBranchesByOrgId } from '@esm-front/shared';
import {
	type FilterChip,
	FilterPanel,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
	ToggleBranchSelection,
} from '@esm-front/shared-ui';
import type { TBranch } from '@esm-front/shared/types';
import { type FC, useCallback, useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../../../store/useUserDataStore';
import type { ProductFilterSchemaType } from '../../schema';

interface FilterProductProps {
	open: boolean;
	activeCount: number;
}

export const FilterProduct: FC<FilterProductProps> = ({
	open,
	activeCount,
}) => {
	const { t } = useTranslation();

	const { userData } = useUserStore();
	const { control, setValue } = useFormContext<ProductFilterSchemaType>();

	const {
		data: branches,
		isLoading,
		refetch,
	} = useOrganizationControllerGetAllBranchesByOrgId<Array<TBranch>>(
		userData?.active_org_id as string,
		{
			query: {
				enabled: !!open,
				queryKey: ['branches', { orgId: userData?.active_org_id }],
			},
		},
	);
	const options = useCreateSelectOptions(branches, {
		labelKey: 'name',
		valueKey: 'id',
	});

	const clearBranchFilter = useCallback(() => {
		setValue('ids', [userData?.active_branch_id as string], {
			shouldDirty: true,
		});
	}, [setValue, userData?.active_branch_id]);

	const activeChips = useMemo<FilterChip[]>(() => {
		if (activeCount === 0) return [];
		return [
			{
				key: 'ids',
				label: t('Filial'),
				onRemove: clearBranchFilter,
			},
		];
	}, [activeCount, clearBranchFilter, t]);

	return (
		<FilterPanel activeChips={activeChips} onClearAll={clearBranchFilter}>
			<form className="grid grid-cols-1 gap-3">
				<FormField
					control={control}
					name="ids"
					render={({ field }) => (
						<FormItem className="w-full">
							<FormLabel isRequired>{t('Filial')}</FormLabel>
							<FormControl>
								<ReactSelect
									{...field}
									options={options}
									refetchAfterRedirect={refetch}
									placeholder={t('Filiallarini tanlang')}
									isLoading={isLoading}
									isClearable={true}
									createURL="/branches"
									isMulti={true}
								/>
							</FormControl>
							<ToggleBranchSelection
								id="check-all-branches-filter"
								options={options}
								defaultValue={[userData?.active_branch_id as string]}
								field={field}
							/>
							<FormMessage />
						</FormItem>
					)}
				/>
			</form>
		</FilterPanel>
	);
};
