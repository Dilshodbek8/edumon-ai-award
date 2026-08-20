import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { FC } from 'react';
import type { Control } from 'react-hook-form';

import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { useLeadBoardControllerGetLeadBoardSection } from '@esm-front/shared';
import type { LeadSections } from '@esm-front/shared/types';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../../store/useUserDataStore';

interface LeadSectionsFieldProps {
	control: Control<any>;
}

export const LeadSectionsField: FC<LeadSectionsFieldProps> = ({ control }) => {
	const { userData } = useUserStore();

	const { data: leadSections, isLoading } =
		useLeadBoardControllerGetLeadBoardSection<Array<LeadSections>>(
			{
				branch_id: userData?.active_branch_id as string,
			},
			{
				query: {
					enabled: !!userData?.active_branch_id,
				},
			},
		);
	// Initialize translation function
	const { t } = useTranslation();

	const options = useCreateSelectOptions(leadSections, {
		labelKey: 'title',
		valueKey: 'id',
	});

	return (
		<FormField
			control={control}
			name="lead_section_id"
			render={({ field }) => (
				<FormItem className="my-2">
					<FormLabel
						isRequired
						hint={t(
							"Forma to'ldirilganda yangi lid Mijozlar boshqaruvi doskasining shu bo'limiga (ustuniga) qo'shiladi.",
						)}
					>
						{t("Lid tushadigan bo'lim")}
					</FormLabel>
					<FormControl>
						<ReactSelect
							{...field}
							options={options}
							isLoading={isLoading}
							isClearable={true}
							isSearchable={true}
							placeholder={t("Bo'limni tanlang")}
						/>
					</FormControl>
					<FormMessage />
				</FormItem>
			)}
		/>
	);
};
