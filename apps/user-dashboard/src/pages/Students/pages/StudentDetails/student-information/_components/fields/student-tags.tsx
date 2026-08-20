import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { TagType, useTagsControllerGetTags } from '@esm-front/shared';
import {
	FormControl,
	FormField,
	FormItem,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { TTags } from '@esm-front/shared/types';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

export const TagIdFields = () => {
	const { userData } = useUserStore();
	const { t } = useTranslation();
	const { control } = useFormContext();

	const {
		data: tags,
		isLoading,
		refetch,
	} = useTagsControllerGetTags<Array<TTags>>(
		{
			branch_id: userData?.active_branch_id as string,
			type: TagType.STUDENT,
		},
		{
			query: {
				enabled: !!userData?.active_branch_id,
			},
		},
	);

	const options = useCreateSelectOptions(tags, {
		labelKey: 'tagName',
		valueKey: 'id',
	});

	return (
		<FormField
			control={control}
			name="tagIds"
			render={({ field }) => {
				return (
					<FormItem>
						<FormControl>
							<ReactSelect
								{...field}
								options={options}
								isMulti={true}
								isLoading={isLoading}
								isClearable={true}
								refetchAfterRedirect={refetch}
								createURL="/settings?current=tags"
								placeholder={t('Taglarni tanlang')}
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				);
			}}
		/>
	);
};
