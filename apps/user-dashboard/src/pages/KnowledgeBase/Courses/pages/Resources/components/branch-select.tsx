import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { useOrganizationControllerGetAllBranchesByOrgId } from '@esm-front/shared';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
	ToggleBranchSelection,
} from '@esm-front/shared-ui';
import type { TBranch } from '@esm-front/shared/types';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useResourceContext } from '@esm-front/shared/hooks';
import type { ResourcesFormSchema } from '../schema';

export const ResourceBranchSelector = () => {
	const { control } = useFormContext<ResourcesFormSchema>();
	const { t } = useTranslation();
	// Store
	const { userData } = useResourceContext();

	const {
		data: branches,
		isLoading: branchLoading,
		refetch: refetchBranches,
	} = useOrganizationControllerGetAllBranchesByOrgId<Array<TBranch>>(
		userData?.active_org_id as string,
		{
			query: {
				enabled: !!userData?.active_org_id,
				queryKey: ['branches', { orgId: userData?.active_org_id }],
			},
		},
	);

	const options = useCreateSelectOptions(branches, {
		labelKey: 'name',
		valueKey: 'id',
	});

	return (
		<FormField
			control={control}
			name="branch_ids"
			render={({ field }) => (
				<FormItem>
					<FormLabel isRequired>{t('Filial')}</FormLabel>
					<FormControl>
						<ReactSelect
							{...field}
							refetchAfterRedirect={refetchBranches}
							options={options}
							placeholder={t('Filiallardan tanlang')}
							isLoading={branchLoading}
							isClearable={true}
							createURL="/branches"
							isMulti={true}
							isSearchable={true}
							menuPlacement="top"
						/>
					</FormControl>
					<FormMessage />
					{userData?.isBusinessOwner && (
						<ToggleBranchSelection field={field} options={options} />
					)}
				</FormItem>
			)}
		/>
	);
};
