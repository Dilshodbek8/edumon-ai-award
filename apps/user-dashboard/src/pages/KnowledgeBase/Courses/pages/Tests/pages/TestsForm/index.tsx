import {
	CreateTestDtoTestType,
	useTestControllerFindOne,
} from '@esm-front/shared';
import { TestProvider } from '@esm-front/shared/hooks';
import { DynamicBreadcrumbs, Wrapper } from '@esm-front/shared-ui';
import { lazy, Suspense, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { useNavigate } from 'react-router-dom';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { useSingleCourseStore } from '../../../../store/single-course-store';
import { TestTypeSelector } from '@esm-front/shared-ui';
import { TestsFormSkeleton } from '@esm-front/shared-ui';

const IELTSFormWrapper = lazy(() =>
	import('@esm-front/shared-ui').then((m) => ({ default: m.IELTSFormWrapper })),
);
const GeneralTestFormWrapper = lazy(() =>
	import('@esm-front/shared-ui').then((m) => ({
		default: m.GeneralTestFormWrapper,
	})),
);

export default function TestsFormPage() {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const { course } = useSingleCourseStore();
	const navigate = useNavigate();
	const [testId] = useQueryState('testId', parseAsString);
	const [courseId] = useQueryState('course_id', parseAsString);
	const [targetParam] = useQueryState('target', parseAsString);
	const isEditMode = !!testId;
	const resolvedCourseId = courseId || course?.id;
	const testListUrl = resolvedCourseId
		? `/learning-hub/courses/${resolvedCourseId}?tab=tests&testTab=tests`
		: '/learning-hub/tests';

	const { data: singleTests, isLoading: isLoadingTest } =
		useTestControllerFindOne(testId!, {
			query: {
				enabled: !!testId,
				queryKey: ['test-questions', testId],
			},
		});

	const [testTypeParam, setTestTypeParam] = useQueryState(
		'test_type',
		parseAsString,
	);
	const selectedTestType = (testTypeParam as CreateTestDtoTestType) || null;

	// Auto-select test type in edit mode based on loaded test
	useEffect(() => {
		if (isEditMode && singleTests && !testTypeParam) {
			const testType = (singleTests as any).test_type as CreateTestDtoTestType;
			if (testType) {
				setTestTypeParam(testType);
			}
		}
	}, [isEditMode, singleTests, testTypeParam, setTestTypeParam]);

	const handleTestTypeSelect = (testType: CreateTestDtoTestType) => {
		setTestTypeParam(testType);
	};

	const isReadOnly = useMemo(() => {
		if (!singleTests || !isEditMode) return false;
		const test = singleTests as any;
		if (test.creator_type === 'ADMINISTRATION') return true;
		if (
			test.creator_type === 'CLIENT' &&
			test.branch_id !== userData?.active_branch_id
		)
			return true;
		return false;
	}, [singleTests, isEditMode, userData?.active_branch_id]);

	if (!userData) return null;

	if (isEditMode && isLoadingTest) {
		return <TestsFormSkeleton />;
	}

	return (
		<TestProvider
			creatorType="CLIENT"
			userData={userData}
			onCreateSuccess={() => navigate(testListUrl)}
			onNavigateToEdit={(id) =>
				navigate(
					`/learning-hub/tests/create?testId=${id}${courseId ? `&course_id=${courseId}` : ''}`,
				)
			}
			testListUrl={testListUrl}
			courseCreateUrl="/courses"
			readOnly={isReadOnly}
			courseSubjectId={course?.subject_id}
		>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Testlar'),
							link: testListUrl,
						},
						{
							title:
								targetParam === 'existing'
									? t('Mavjud testga savol qoʻshish')
									: testId
										? t("Testni o'zgartirish")
										: t('Yangi test yaratish'),
							link: window.location.pathname,
						},
					]}
				/>
			</div>
			{/* Show test type selector only for new tests (not edit mode) */}
			{!isEditMode && !selectedTestType && (
				<Wrapper>
					<TestTypeSelector onSelect={handleTestTypeSelect} />
				</Wrapper>
			)}

			{/* Show appropriate form based on test type */}
			{selectedTestType === CreateTestDtoTestType.GENERAL && (
				<Suspense fallback={<TestsFormSkeleton />}>
					<GeneralTestFormWrapper />
				</Suspense>
			)}

			{selectedTestType === CreateTestDtoTestType.IELTS_ACADEMIC && (
				<Suspense fallback={<TestsFormSkeleton />}>
					<IELTSFormWrapper />
				</Suspense>
			)}
		</TestProvider>
	);
}
