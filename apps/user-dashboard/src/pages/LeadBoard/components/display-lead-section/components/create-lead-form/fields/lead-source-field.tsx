import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { useLeadSourceControllerGetLeadSource } from '@esm-front/shared';
import {
	FormField,
	FormItem,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { LeadSourceType } from '@esm-front/shared/types';
import type { FC } from 'react';
import type { Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../../../../store/useUserDataStore';
import type { AddSectionFormSchemaType } from '../schema';

interface Props {
	control: Control<AddSectionFormSchemaType>;
	resetKey: number;
}

export const LeadSourceField: FC<Props> = ({ control, resetKey }) => {
	const { t } = useTranslation();

	const { userData } = useUserStore();

	const {
		data: sources,
		isLoading,
		refetch,
	} = useLeadSourceControllerGetLeadSource<LeadSourceType[]>(
		{
			branch_id: userData?.active_branch_id as string,
		},
		{
			query: {
				enabled: !!userData?.active_branch_id,
			},
		},
	);

	const sourceOptions = useCreateSelectOptions(sources, {
		labelKey: 'name',
		valueKey: 'id',
	});

	return (
		<FormField
			control={control}
			name="lead_source_id"
			render={({ field }) => {
				return (
					<FormItem>
						<ReactSelect
							{...field}
							inputId="lead-source-identifier"
							isLoading={isLoading}
							placeholder={t('Mijozlar manbasidan tanlash')}
							key={resetKey}
							options={sourceOptions}
							refetchAfterRedirect={refetch}
							createURL="/settings?current=lead-source"
						/>
						<FormMessage />
					</FormItem>
				);
			}}
		/>
	);
};
