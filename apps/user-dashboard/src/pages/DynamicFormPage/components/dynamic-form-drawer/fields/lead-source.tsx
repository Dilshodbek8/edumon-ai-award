import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { useLeadSourceControllerGetLeadSource } from '@esm-front/shared';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { LeadSourceType } from '@esm-front/shared/types';
import type { Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../../store/useUserDataStore';
import type { formSchemaType } from '../../../schema';

interface LeadSourceFieldProps {
	control: Control<formSchemaType>;
}

export function LeadSourceField({ control }: LeadSourceFieldProps) {
	const { userData } = useUserStore();
	const { t } = useTranslation();

	const queryOptions = {
		branch_id: userData?.active_branch_id,
	};

	const {
		data: leadSources,
		isLoading,
		refetch: refetchLeadSources,
	} = useLeadSourceControllerGetLeadSource<Array<LeadSourceType>>(
		{
			branch_id: userData?.active_branch_id as string,
		},
		{
			query: {
				queryKey: ['lead-source', queryOptions],
				enabled: !!userData?.active_branch_id,
			},
		},
	);

	const options = useCreateSelectOptions(leadSources, {
		labelKey: 'name',
		valueKey: 'id',
	});

	return (
		<FormField
			control={control}
			name="lead_source_id"
			render={({ field }) => (
				<FormItem>
					<FormLabel
						htmlFor="lead-source-id"
						isRequired
						hint={t(
							"Bu forma orqali kelgan lidlar qaysi manbaga (Instagram, Telegram, reklama va h.k.) tegishli ekanini belgilaydi. Manbalar bo'yicha statistika hisobotlarda ko'rinadi.",
						)}
					>
						{t('Lidlar manbasi')}
					</FormLabel>
					<FormControl>
						<ReactSelect
							{...field}
							inputId="lead-source-id"
							className="w-full"
							isLoading={isLoading}
							isSearchable={true}
							isClearable={true}
							createURL="/settings?current=lead-source"
							placeholder={t('Lid manbasini tanlang')}
							options={options}
							refetchAfterRedirect={refetchLeadSources}
						/>
					</FormControl>
					<FormMessage />
				</FormItem>
			)}
		/>
	);
}
