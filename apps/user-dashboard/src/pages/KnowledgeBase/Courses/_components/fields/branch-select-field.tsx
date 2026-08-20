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
import useUserStore from '../../../../../store/useUserDataStore';

export function BranchSelectField() {
	const { userData } = useUserStore();
	const { control } = useFormContext();

	const { data, isLoading, refetch } =
		useOrganizationControllerGetAllBranchesByOrgId<Array<TBranch>>(
			userData?.active_org_id as string,
			{
				query: {
					enabled: !!userData?.active_org_id,
					queryKey: ['branches', { orgId: userData?.active_org_id }],
				},
			},
		);

	const options = useCreateSelectOptions(data, {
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
					<FormLabel htmlFor="branches" isRequired>
						{t('Filial')}
					</FormLabel>
					<FormControl>
						<ReactSelect
							{...field}
							options={options}
							placeholder={t('Filiallarini tanlang')}
							isLoading={isLoading}
							menuPlacement="top"
							inputId="branches"
							refetchAfterRedirect={refetch}
							createURL="/branches"
							isClearable={true}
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
