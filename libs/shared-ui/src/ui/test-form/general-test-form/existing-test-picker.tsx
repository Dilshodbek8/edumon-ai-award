import {
	useTestControllerGetResource,
	type TestListResponseDto,
} from '@esm-front/shared';
import {
	useCreateSelectOptions,
	useTestContext,
} from '@esm-front/shared/hooks';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import type { GeneralTestFormSchemaType } from '@esm-front/shared/schema';
import { FormItem, FormLabel, ReactSelect } from '@esm-front/shared-ui';
import { filterGeneralTests } from './appendable-tests';

export function ExistingTestPicker() {
	const { t } = useTranslation();
	const { userData, creatorType } = useTestContext();
	const { watch } = useFormContext<GeneralTestFormSchemaType>();
	const courseId = watch('course_id');
	const [testId, setTestId] = useQueryState('testId', parseAsString);

	const isClient = creatorType === 'CLIENT';

	const { data, isLoading } = useTestControllerGetResource<TestListResponseDto>(
		{
			...(isClient && {
				branch_id: userData?.active_branch_id,
				org_id: userData?.active_org_id,
			}),
			creator_type: creatorType,
			course_id: courseId || undefined,
			pageable: false,
		},
		{
			query: {
				enabled: !!courseId && (isClient ? !!userData?.active_branch_id : true),
				queryKey: [
					'test-append-picker',
					creatorType,
					userData?.active_branch_id,
					courseId,
				],
			},
		},
	);

	const options = useCreateSelectOptions(filterGeneralTests(data?.data), {
		labelKey: 'name',
		valueKey: 'id',
	});

	return (
		<FormItem className="w-full">
			<FormLabel>
				{t('Mavjud test')} <span className="text-destructive">*</span>
			</FormLabel>
			<ReactSelect
				value={testId ?? ''}
				onChange={(value) => setTestId((value as string) || null)}
				options={options}
				isLoading={isLoading}
				isDisabled={!courseId}
				isClearable
				isSearchable
				placeholder={
					courseId ? t('Mavjud testni tanlang') : t('Avval kursni tanlang')
				}
			/>
		</FormItem>
	);
}
