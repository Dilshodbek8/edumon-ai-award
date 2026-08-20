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
import type { dayOffFormSchemaType } from '../../../_schema';
import useUserStore from '@user-dashboard/store/useUserDataStore';

export const DayOffBranchesSelectField = () => {
	const { control } = useFormContext<dayOffFormSchemaType>();
	const { t } = useTranslation();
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

	return (
		<FormField
			control={control}
			name="branch_id"
			render={({ field }) => (
				<FormItem>
					<FormLabel isRequired>{t('Filial')}</FormLabel>
					<FormControl>
						<ReactSelect
							{...field}
							options={options}
							createURL="/branches"
							placeholder={t('Filiallardan tanlang')}
							isLoading={isLoading}
							isClearable={true}
							inputId="branches"
							refetchAfterRedirect={refetch}
							isMulti={true}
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
