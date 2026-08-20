import {
	CreateTestDtoTestType,
	useTestControllerFindOne,
} from '@esm-front/shared';
import { TestProvider } from '@esm-front/shared/hooks';
import { DynamicBreadcrumbs, Wrapper } from '@esm-front/shared-ui';
import { lazy, Suspense, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { useNavigate } from 'react-router-dom';
import useUserStore from '../../../../store/useUserDataStore';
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

export default function AdminTestsFormPage() {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const navigate = useNavigate();
	const [testId] = useQueryState('testId', parseAsString);
	const isEditMode = !!testId;

	const { data: singleTests, isLoading: isLoadingTest } =
		useTestControllerFindOne(testId!, {
			query: {
				enabled: !!testId,
				queryKey: ['test-questions', testId],
			},
		});

	// Keep the chosen test type in the URL (like the user-dashboard form) so a
	// refresh or navigation doesn't bounce the user back to the type selector.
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

	if (!userData) return null;

	if (isEditMode && isLoadingTest) {
		return <TestsFormSkeleton />;
	}

	return (
		<TestProvider
			creatorType="ADMINISTRATION"
			userData={userData}
			onCreateSuccess={() => navigate('/tests')}
			onNavigateToEdit={(id) => navigate(`/tests/create?testId=${id}`)}
			testListUrl="/tests"
			courseCreateUrl="/courses"
		>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Testlar'),
							link: '/tests',
						},
						{
							title: testId ? t("Testni o'zgartirish") : t('Yangi test yaratish'),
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
				<Suspense fallback={<TestsFormSkeleton variant="general" />}>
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
