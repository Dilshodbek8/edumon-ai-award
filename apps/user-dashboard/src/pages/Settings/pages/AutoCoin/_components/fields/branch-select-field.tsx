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
import type { Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../../../store/useUserDataStore';
import type { AutoCoinFormSchemaType } from '../../schema';

interface BranchSelectFieldProps {
	control: Control<AutoCoinFormSchemaType>;
}

export default function BranchSelectField({ control }: BranchSelectFieldProps) {
	const { userData } = useUserStore();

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

	const { t } = useTranslation();

	return (
		<FormField
			control={control}
			name="branches"
			render={({ field }) => (
				<FormItem className="w-full">
					<FormLabel isRequired>{t('Filial')}</FormLabel>
					<FormControl>
						<ReactSelect
							{...field}
							options={options}
							placeholder={t('Filiallarini tanlang')}
							isLoading={branchLoading}
							isClearable={true}
							createURL="/branches"
							menuPlacement="top"
							refetchAfterRedirect={refetchBranches}
							isMulti={true}
						/>
					</FormControl>
					<FormMessage />
					<ToggleBranchSelection field={field as any} options={options} />
				</FormItem>
			)}
		/>
	);
}
