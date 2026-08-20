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
import useUserStore from '@user-dashboard/store/useUserDataStore';
import type { Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

interface BranchSelectFieldProps {
	control: Control<any>;
}

export default function BranchSelectField({ control }: BranchSelectFieldProps) {
	const { userData } = useUserStore();

	const {
		data: branches,
		isLoading,
		refetch,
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
				<FormItem>
					<FormLabel isRequired>{t('Filial')}</FormLabel>
					<FormControl>
						<ReactSelect
							{...field}
							options={options}
							placeholder={t('Filiallarini tanlang')}
							isLoading={isLoading}
							refetchAfterRedirect={refetch}
							isClearable={true}
							createURL="/branches"
							isMulti={true}
						/>
					</FormControl>
					<ToggleBranchSelection field={field} options={options} />
					<FormMessage />
				</FormItem>
			)}
		/>
	);
}
