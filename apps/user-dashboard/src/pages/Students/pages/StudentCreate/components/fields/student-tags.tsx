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
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../../../store/useUserDataStore';

export const TagIdFields = () => {
	const { userData } = useUserStore();
	const { t } = useTranslation();

	const { control } = useFormContext();

	const {
		data: tags,
		isLoading,
		refetch,
	} = useTagsControllerGetTags<Array<TTags>>({
		branch_id: userData?.active_branch_id as string,
		type: TagType.STUDENT,
	});

	const options = useCreateSelectOptions(tags, {
		labelKey: 'tagName',
		valueKey: 'id',
	});

	return (
		<div>
			<FormField
				control={control}
				name="tagIds"
				render={({ field }) => {
					return (
						<FormItem>
							<FormControl>
								<ReactSelect
									{...field}
									placeholder={t('Taglarni tanlang')}
									options={options}
									inputId="tags-identifier"
									refetchAfterRedirect={refetch}
									isMulti={true}
									isLoading={isLoading}
									className="text-sm"
									createURL="/settings?current=tags"
									isClearable
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					);
				}}
			/>
		</div>
	);
};
