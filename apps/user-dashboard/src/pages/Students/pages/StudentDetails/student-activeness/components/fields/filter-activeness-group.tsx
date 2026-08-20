import { parseAsString, useQueryState } from 'nuqs';
import { useStudentAndGroupControllerGetStudentGroups } from '@esm-front/shared';
import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	FormControl,
	FormField,
	FormItem,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { StudentOfGroup } from '@esm-front/shared/types';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import type { FC } from 'react';
import type { Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import type { StudentActivenessSchema } from '../../schema';

interface Props {
	readonly control: Control<StudentActivenessSchema>;
}

export const FilterActivenessGroup: FC<Props> = ({ control }) => {
	const { t } = useTranslation();

	const { userData } = useUserStore();

	const params = useParams<{ id: string }>();
	const [, setGroupId] = useQueryState('group_id', parseAsString);

	const queryOptions = {
		branch_id: userData?.active_branch_id as string,
		is_populated: false,
		student_id: params?.id!,
	};

	const { data: studentStudyGroups, isLoading: groupOfStudentLoading } =
		useStudentAndGroupControllerGetStudentGroups<Array<StudentOfGroup>>(
			queryOptions,
			{
				query: {
					enabled: !!userData?.active_branch_id && !!params?.id,
					queryKey: ['group-of-student', queryOptions],
				},
			},
		);

	const options = useCreateSelectOptions(studentStudyGroups, {
		labelKey: 'name',
		valueKey: 'id',
	});

	return (
		<FormField
			control={control}
			name="group_id"
			render={({ field }) => (
				<FormItem className="w-full">
					<FormControl>
						<ReactSelect
							options={options}
							placeholder={t('Guruhni tanlang')}
							isLoading={groupOfStudentLoading}
							value={field.value}
							isClearable={true}
							onChange={(value) => {
								setGroupId(value as string);
								field.onChange(value);
								if (!value) {
									setGroupId(null);
									return;
								}
							}}
						/>
					</FormControl>
				</FormItem>
			)}
		/>
	);
};
