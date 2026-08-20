import { useTranslationHook } from '@esm-front/shared/hooks';
import { useGenderControllerFindAll } from '@esm-front/shared';
import {
	FormControl,
	FormField,
	FormItem,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { GenderType } from '@esm-front/shared/types';
import { type FC, useMemo } from 'react';
import type { Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
interface StudentGenderFieldProps {
	control: Control<any>;
}

export const StudentGenderField: FC<StudentGenderFieldProps> = ({
	control,
}) => {
	const { t } = useTranslation();
	const { data, isLoading: genderLoading } =
		useGenderControllerFindAll<Array<GenderType>>();
	const { translate } = useTranslationHook();

	const genderOptions = useMemo(() => {
		if (!data) return [];
		return data?.map((gender) => {
			return {
				label: translate(gender, 'name'),
				value: gender?.id,
			};
		});
	}, [data]);

	return (
		<FormField
			control={control}
			name="gender"
			render={({ field }) => (
				<FormItem>
					<FormControl>
						<ReactSelect
							{...field}
							options={genderOptions}
							isLoading={genderLoading}
							isClearable={true}
							placeholder={t('Jinsi tanlang')}
						/>
					</FormControl>
					<FormMessage />
				</FormItem>
			)}
		/>
	);
};
