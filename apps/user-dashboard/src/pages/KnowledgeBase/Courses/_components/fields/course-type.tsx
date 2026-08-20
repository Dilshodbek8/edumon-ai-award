import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import { CourseTypeEnum } from '@esm-front/shared/enum';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
export const CourseTypeField = () => {
	const { t } = useTranslation();
	const { control } = useFormContext();
	const options = [{ label: t('Offline'), value: CourseTypeEnum.OFFLINE }];
	return (
		<FormField
			name="course_type"
			control={control}
			render={({ field }) => (
				<FormItem className="w-full">
					<FormLabel isRequired>{t('Kurs turi')}</FormLabel>
					<FormControl>
						<ReactSelect
							value={field.value}
							onChange={field.onChange}
							options={options}
							isClearable={true}
							className="mb-1"
							placeholder={t('Kurs turi tanlang')}
						/>
					</FormControl>
					<FormMessage />
				</FormItem>
			)}
		/>
	);
};
