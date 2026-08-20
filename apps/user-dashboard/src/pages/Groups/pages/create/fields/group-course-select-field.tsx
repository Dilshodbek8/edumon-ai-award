import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { useCourseControllerGetResource } from '@esm-front/shared';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { TCourse } from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { addMonths } from 'date-fns';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../../store/useUserDataStore';
import type { GroupFormSchemaType } from '../../../schema';

const startedAt = new Date();

export function CourseSelectField() {
	const { t } = useTranslation();
	const { control, setValue } = useFormContext<GroupFormSchemaType>();
	const { userData } = useUserStore();

	const { data: courses, isLoading } = useCourseControllerGetResource<
		APIResponse<TCourse>
	>(
		{
			page: PAGE_START,
			take: TAKE_DATA_LIMIT,
			branch_id: userData?.active_branch_id as string,
			org_id: userData?.active_org_id,
		},
		{ query: { enabled: !!userData?.active_branch_id } },
	);

	const courseOptions = useCreateSelectOptions(courses?.data, {
		labelKey: 'name',
		valueKey: 'id',
	});

	function handleSelectCourse(course: string) {
		const courseData = courses?.data?.find(
			(courseData) => courseData.id === course,
		);

		if (courseData) {
			setValue('course_cost', courseData.cost); /// Set course cost
			const completedAt = addMonths(startedAt, courseData?.course_duration);
			setValue('completed_at', completedAt); /// Set completed at
		}
	}

	return (
		<FormField
			control={control}
			name="course_id"
			render={({ field }) => (
				<FormItem className="w-full">
					<FormLabel isRequired htmlFor="course">
						{t('Kurs')}
					</FormLabel>
					<FormControl>
						<ReactSelect
							isLoading={isLoading}
							inputId="course"
							createURL="/learning-hub?current=courses"
							value={field.value}
							onChange={(course) => {
								handleSelectCourse(course as string);
								field.onChange(course);
							}}
							isClearable={true}
							isSearchable={true}
							options={courseOptions}
							placeholder={t('Kursni tanlang')}
						/>
					</FormControl>
					<FormMessage />
				</FormItem>
			)}
		/>
	);
}
