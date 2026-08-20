import { HomeworkType } from '@esm-front/shared';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@esm-front/shared-ui';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { assignmentTypeSelector } from '../constants';

interface Props {
	themeIndex: number;
	homeworkIndex: number;
	/**
	 * Whether the course's subject has a language_code — passed down from the
	 * form (which fetches the course itself) instead of reading the
	 * single-course store, which is cleared when CourseDetails unmounts.
	 */
	hasVocabulary?: boolean;
}

export const AssignmentTypeSelector: FC<Props> = ({
	themeIndex,
	homeworkIndex,
	hasVocabulary = false,
}) => {
	const { t } = useTranslation();
	const allOptions = assignmentTypeSelector(t);
	const options = hasVocabulary
		? allOptions
		: allOptions.filter((opt) => opt.value !== HomeworkType.VOCABULARY);

	return (
		<FormField
			name={`themes.${themeIndex}.homeworks.${homeworkIndex}.type`}
			render={({ field }) => (
				<FormItem className="w-full">
					<FormLabel>{t('Berilayotgan vazifa formati')}</FormLabel>
					<FormControl>
						<Select
							value={field?.value}
							onValueChange={(value) => field.onChange(value)}
							defaultValue={field.value}
						>
							<SelectTrigger className="h-max">
								<SelectValue placeholder={t('Uyga vazifa turini tanlang')} />
							</SelectTrigger>
							<SelectContent className="h-max bg-background">
								{options.map((option) => (
									<SelectItem key={option.value} value={option.value}>
										{option.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</FormControl>
				</FormItem>
			)}
		/>
	);
};
