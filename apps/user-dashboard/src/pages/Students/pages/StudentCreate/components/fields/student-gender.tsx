import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { useGenderControllerFindAll } from '@esm-front/shared';
import {
	FormControl,
	FormField,
	FormItem,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { GenderType } from '@esm-front/shared/types';
import type { FC } from 'react';
import type { Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
interface StudentGenderFieldProps {
	control: Control<any>;
}

export const StudentGenderField: FC<StudentGenderFieldProps> = ({
	control,
}) => {
	const { t } = useTranslation();
	const { data, isLoading } = useGenderControllerFindAll<Array<GenderType>>();
	const genderOptions = useCreateSelectOptions(data, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	return (
		<FormField
			control={control}
			name="gender"
			render={({ field }) => (
				<FormItem>
					<FormControl>
						<ReactSelect
							onChange={field.onChange}
							isLoading={isLoading}
							value={field.value}
							options={genderOptions}
							placeholder={t('Jinsini tanlang')}
						/>
					</FormControl>
					<FormMessage />
				</FormItem>
			)}
		/>
	);
};
