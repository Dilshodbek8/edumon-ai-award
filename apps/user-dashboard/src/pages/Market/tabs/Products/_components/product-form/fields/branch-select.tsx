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
import useUserStore from '../../../../../../../store/useUserDataStore';
import type { FormSchemaType } from '../../../schema';

export default function BranchSelectField() {
	const { userData } = useUserStore();

	const { control } = useFormContext<FormSchemaType>();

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
					<FormLabel isRequired>{t('Filial')}</FormLabel>
					<FormControl>
						<ReactSelect
							{...field}
							createURL="/branches"
							options={options}
							placeholder={t('Filiallarini tanlang')}
							isLoading={isLoading}
							isClearable={true}
							inputId="branches"
							refetchAfterRedirect={refetch}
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
