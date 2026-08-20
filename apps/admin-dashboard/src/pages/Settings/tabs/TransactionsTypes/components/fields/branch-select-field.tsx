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
import type { TTransactionTypeSchema } from '../../schema';
import useUserStore from './../../../../../../store/useUserDataStore';

interface BranchSelectFieldProps {
	control: Control<TTransactionTypeSchema>;
}

export default function BranchSelectField({ control }: BranchSelectFieldProps) {
	const { userData } = useUserStore();

	const { data, isLoading, refetch } =
		useOrganizationControllerGetAllBranchesByOrgId<Array<TBranch>>(
			userData?.active_org_id as string,
			{
				query: {
					queryKey: ['branches', { orgId: userData?.active_org_id }],
					enabled: !!userData?.active_org_id,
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
				<FormItem>
					<FormLabel htmlFor="branches" isRequired>
						{t('Filial')}
					</FormLabel>
					<FormControl>
						<ReactSelect
							value={field.value as Array<string>}
							onChange={field.onChange}
							options={options}
							createURL="/branches"
							refetchAfterRedirect={refetch}
							inputId="branches"
							placeholder={t('Filiallarini tanlang')}
							isLoading={isLoading}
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
