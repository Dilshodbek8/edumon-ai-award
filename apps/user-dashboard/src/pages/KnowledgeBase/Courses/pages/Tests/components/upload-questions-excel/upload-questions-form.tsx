import {
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Input,
	ReactSelect,
} from '@esm-front/shared-ui';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useCourseControllerGetResource } from '@esm-front/shared';
import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import type { APIResponse } from '@esm-front/shared/types';
import type { TCourse } from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import type { TQuestionsFormSchema } from '../../schema';

export default function UploadQuestionsForm() {
	const { t } = useTranslation();
	const { userData } = useUserStore();

	const form = useFormContext<TQuestionsFormSchema>();

	const { data: coursesData } = useCourseControllerGetResource<
		APIResponse<TCourse>
	>(
		{
			branch_id: userData?.active_branch_id,
			org_id: userData?.active_org_id,
			page: PAGE_START,
			take: TAKE_DATA_LIMIT,
		},
		{
			query: {
				enabled: !!userData?.active_branch_id,
			},
		},
	);

	const courseOptions = useCreateSelectOptions(coursesData?.data, {
		labelKey: 'name',
		valueKey: 'id',
	});

	return (
		<div className="space-y-4">
			<FormField
				control={form.control}
				name="name"
				render={({ field }) => (
					<FormItem>
						<FormLabel isRequired htmlFor="name">
							{t('Nomi')}
						</FormLabel>
						<FormControl>
							<Input {...field} id="name" placeholder={t('Nomi')} />
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>
			<FormField
				control={form.control}
				name="course_id"
				render={({ field }) => (
					<FormItem>
						<FormLabel isRequired htmlFor="course">
							{t('Kurs')}
						</FormLabel>
						<FormControl>
							<ReactSelect
								{...field}
								inputId="course"
								options={courseOptions}
								createURL="/learning-hub?current=courses"
								placeholder={t('Kursni tanlang')}
								isSearchable
								isClearable
								aria-label={t('Kursni tanlang')}
							/>
						</FormControl>
						<FormDescription>
							{t('Yaratilayotgan testlar uchun kursni tanlang')}
						</FormDescription>
						<FormMessage />
					</FormItem>
				)}
			/>
		</div>
	);
}
